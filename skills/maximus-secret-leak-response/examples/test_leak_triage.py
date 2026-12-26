"""Self-test. Builds throwaway repos with made-up tokens. Skips if no scanner is installed."""
import os, random, shutil, string, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
SCRIPT = os.path.join(HERE, "leak_triage.py")


def fake(seed):  # built at run time so this file never holds a token-shaped string
    return "gh" + "p_" + "".join(random.Random(seed).choices(string.ascii_letters + string.digits, k=36))


def sh(cwd, *cmd):
    subprocess.run(cmd, cwd=cwd, check=True, capture_output=True)


def write(d, name, text):
    with open(os.path.join(d, name), "w") as f:
        f.write(text)


def commit(d, msg):
    sh(d, "git", "add", "-A")
    sh(d, "git", "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qm", msg)


def triage(d, scanner):
    p = subprocess.run([sys.executable, SCRIPT, d, "--scanner", scanner], capture_output=True, text=True)
    return p.returncode, p.stdout + p.stderr


def check(scanner):
    with tempfile.TemporaryDirectory() as t:
        repo, remote = os.path.join(t, "repo"), os.path.join(t, "remote.git")
        os.mkdir(repo)
        assert triage(repo, scanner)[0] == 2, "a folder that is not a repo must not pass"
        sh(t, "git", "init", "-q", "--bare", remote)
        sh(repo, "git", "init", "-q", "-b", "main")
        write(repo, ".gitignore", ".env\n")
        commit(repo, "clean")
        code, out = triage(repo, scanner)
        assert code == 0, out
        pushed, local, env = fake(1), fake(2), fake(3)
        write(repo, "old.txt", f"token={pushed}\n"); commit(repo, "add")
        os.remove(os.path.join(repo, "old.txt")); commit(repo, "remove")
        sh(repo, "git", "remote", "add", "origin", remote)
        sh(repo, "git", "push", "-q", "origin", "main")
        write(repo, "new.txt", f"token={local}\n"); commit(repo, "local")
        write(repo, ".env", f"TOKEN={env}\n")
        code, out = triage(repo, scanner)
        assert code == 1, out
        for want in ("PUSHED", "COMMITTED", "LOCAL ONLY", "old.txt", ".env"):
            assert want in out, (want, out)
        for secret in (pushed, local, env):
            assert secret not in out and secret[4:12] not in out, "a value leaked into the report"
        shallow = os.path.join(t, "shallow")
        sh(t, "git", "clone", "-q", "--depth", "1", "file://" + remote, shallow)
        assert triage(shallow, scanner)[0] == 2, "a shallow clone must not pass"


if __name__ == "__main__":
    tools = [t for t in ("gitleaks", "betterleaks") if shutil.which(t)]
    if not tools:
        print("skipped: no scanner installed")
    for t in tools:
        check(t)
        print("ok", t)
