"""Practice target: a script with one real bottleneck and one tempting distraction.

python3 slow_dedupe.py 40000            slow version
python3 slow_dedupe.py 40000 distract   speeds up a part that takes almost no time
python3 slow_dedupe.py 40000 fix        fixes the part that does
"""
import sys


def load(n):
    return [f"user{i % 5000}@example.com" for i in range(n)]


def dedupe(items):
    seen = []
    for x in items:
        if x not in seen:  # searches the whole list every time
            seen.append(x)
    return seen


def dedupe_fixed(items):
    return list(dict.fromkeys(items))


def shout(items):
    out = ""
    for x in items:
        out += x.upper() + "\n"
    return out


def shout_faster(items):
    return "\n".join(map(str.upper, items)) + "\n"


if __name__ == "__main__":
    n, mode = int(sys.argv[1]), sys.argv[2] if len(sys.argv) > 2 else "slow"
    unique = (dedupe_fixed if mode == "fix" else dedupe)(load(n))
    text = (shout_faster if mode == "distract" else shout)(unique)
    print(len(unique), len(text))
