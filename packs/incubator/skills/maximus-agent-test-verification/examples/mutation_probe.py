#!/usr/bin/env python3
"""Small mutation probe and assertion-strength scan for Python projects.

Illustrative, stdlib only. Not a replacement for mutmut, Stryker, or PIT.

  python3 mutation_probe.py --project DIR --target pkg/mod.py \
      --tests "python3 -m unittest -q" [--tests-glob 'test_*.py'] [--min 0.7]

For each mutant (comparison flip, and/or swap, +/- swap, integer constant
+1) it copies the project to a temp dir, applies the one edit, and runs the
test command. Exit code 0 from the tests = mutant survived. Other non-zero
exits count as killed; timeouts count as killed.
It also classifies asserts in test files as strong, weak (presence or
truthiness only), trivial (constant), or mock-only, and lists test
functions with no assertion.
Exit 0 = score >= --min, 1 = below, 2 = bad input or baseline tests fail.
"""
import argparse, ast, glob, os, shutil, subprocess, sys, tempfile

CMP = {ast.Lt: ast.LtE, ast.LtE: ast.Lt, ast.Gt: ast.GtE, ast.GtE: ast.Gt,
       ast.Eq: ast.NotEq, ast.NotEq: ast.Eq}
BIN = {ast.Add: ast.Sub, ast.Sub: ast.Add}


def sites(tree):
    out = []
    for node in ast.walk(tree):
        if isinstance(node, ast.Compare):
            for i, op in enumerate(node.ops):
                if type(op) in CMP:
                    out.append(("cmp", node.lineno, node.col_offset, i))
        elif isinstance(node, ast.BoolOp):
            out.append(("bool", node.lineno, node.col_offset, 0))
        elif isinstance(node, ast.BinOp) and type(node.op) in BIN:
            out.append(("bin", node.lineno, node.col_offset, 0))
        elif (isinstance(node, ast.Constant) and type(node.value) is int):
            out.append(("const", node.lineno, node.col_offset, 0))
    return out


def mutate(src, site):
    kind, line, col, i = site
    tree = ast.parse(src)
    for node in ast.walk(tree):
        if getattr(node, "lineno", None) != line or node.col_offset != col:
            continue
        if kind == "cmp" and isinstance(node, ast.Compare):
            old = node.ops[i]
            node.ops[i] = CMP[type(old)]()
            return ast.unparse(tree), f"{type(old).__name__}->{type(node.ops[i]).__name__}"
        if kind == "bool" and isinstance(node, ast.BoolOp):
            node.op = ast.Or() if isinstance(node.op, ast.And) else ast.And()
            return ast.unparse(tree), "and<->or"
        if kind == "bin" and isinstance(node, ast.BinOp):
            old = node.op
            node.op = BIN[type(old)]()
            return ast.unparse(tree), f"{type(old).__name__}->{type(node.op).__name__}"
        if kind == "const" and isinstance(node, ast.Constant):
            node.value = node.value + 1
            return ast.unparse(tree), f"{node.value - 1}->{node.value}"
    return None, None


def run(cmd, cwd, timeout):
    try:
        return subprocess.run(cmd, shell=True, cwd=cwd, timeout=timeout,
                              stdout=subprocess.DEVNULL,
                              stderr=subprocess.DEVNULL).returncode
    except subprocess.TimeoutExpired:
        return -1


def classify(test):
    if isinstance(test, ast.Constant):
        return "trivial"
    if isinstance(test, ast.Compare) and len(test.ops) == 1:
        op, right = test.ops[0], test.comparators[0]
        if isinstance(op, (ast.Is, ast.IsNot)) and isinstance(right, ast.Constant) and right.value is None:
            return "weak"
        if ast.dump(test.left) == ast.dump(right):
            return "trivial"
        return "strong"
    if isinstance(test, (ast.Name, ast.Attribute, ast.Call)):
        if isinstance(test, ast.Call) and getattr(test.func, "id", "") in ("isinstance", "len", "bool"):
            return "weak"
        return "weak"
    return "strong"


WEAK_METHODS = {"assertIsNotNone", "assertTrue", "assertIsNone", "assertFalse",
                "assertIsInstance"}
MOCK_METHODS = {"assert_called", "assert_called_once", "assert_called_with",
                "assert_called_once_with", "assert_any_call"}


def scan_tests(files):
    counts = {"strong": 0, "weak": 0, "trivial": 0, "mock-only": 0}
    empty = []
    for f in files:
        tree = ast.parse(open(f).read())
        for fn in ast.walk(tree):
            if not (isinstance(fn, ast.FunctionDef) and fn.name.startswith("test")):
                continue
            n = 0
            for node in ast.walk(fn):
                if isinstance(node, ast.Assert):
                    counts[classify(node.test)] += 1; n += 1
                elif isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute):
                    m = node.func.attr
                    if m in MOCK_METHODS:
                        counts["mock-only"] += 1; n += 1
                    elif m in WEAK_METHODS:
                        counts["weak"] += 1; n += 1
                    elif m.startswith("assert") or m == "fail":
                        counts["strong"] += 1; n += 1
            if n == 0:
                empty.append(f"{os.path.basename(f)}::{fn.name}")
    return counts, empty


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--project", required=True)
    ap.add_argument("--target", required=True, help="path relative to project")
    ap.add_argument("--tests", required=True, help="shell command run in project copy")
    ap.add_argument("--tests-glob", default="test_*.py")
    ap.add_argument("--min", type=float, default=0.7)
    ap.add_argument("--timeout", type=int, default=60)
    a = ap.parse_args()
    target = os.path.join(a.project, a.target)
    if not os.path.isfile(target):
        print(f"error: no target {target}", file=sys.stderr); return 2
    src = open(target).read()

    files = glob.glob(os.path.join(a.project, "**", a.tests_glob), recursive=True)
    counts, empty = scan_tests(files)
    total = sum(counts.values()) or 1
    print("assertions:", ", ".join(f"{k}={v}" for k, v in counts.items()),
          f"(weak+trivial+mock-only share {(total - counts['strong']) / total:.0%})")
    for e in empty:
        print("  no assertion:", e)

    with tempfile.TemporaryDirectory() as tmp:
        work = os.path.join(tmp, "p")
        shutil.copytree(a.project, work)
        if run(a.tests, work, a.timeout) != 0:
            print("error: tests fail on unmutated code", file=sys.stderr); return 2
        killed, survivors, mutants = 0, [], 0
        for s in sites(ast.parse(src)):
            new, label = mutate(src, s)
            if new is None:
                continue
            mutants += 1
            open(os.path.join(work, a.target), "w").write(new)
            if run(a.tests, work, a.timeout) == 0:
                survivors.append(f"line {s[1]}: {label}")
            else:
                killed += 1
        open(os.path.join(work, a.target), "w").write(src)
    score = killed / mutants if mutants else 0.0
    print(f"mutants={mutants} killed={killed} survived={len(survivors)} score={score:.0%}")
    for s in survivors:
        print("  survived:", s)
    return 0 if score >= a.min else 1


if __name__ == "__main__":
    sys.exit(main())
