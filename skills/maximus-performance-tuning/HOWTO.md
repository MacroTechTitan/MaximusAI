# HOWTO — maximus-performance-tuning

## 1. Practice run

```bash
S=examples/slow_dedupe.py
hyperfine --warmup 2 --runs 20 --export-json r.json \
  "python3 $S 40000 slow" "python3 $S 40000 distract" "python3 $S 40000 fix"
python3 examples/compare_runs.py r.json
```

`distract` improves a loop that looks bad and takes almost no time. `fix` changes one line where the time goes. Only one comes back FASTER.

## 2. Working or waiting?

```bash
time python3 job.py
```

`user` plus `sys` close to `real` means computing. Far below `real` means waiting.

## 3. Profile Python

```bash
py-spy record -o profile.svg -- python3 job.py          # computing
py-spy record --idle -o profile.svg -- python3 job.py   # includes waiting
```

Attaching to a running process usually needs root. In Docker it needs `--cap-add SYS_PTRACE`.

## 4. A slow query

Run `EXPLAIN (ANALYZE, BUFFERS)` in PostgreSQL on a copy with production-sized data. `ANALYZE` executes the statement, so wrap anything that writes in a transaction and roll it back. Also count queries per request: a hundred fast ones is a common cause.

## 5. Judge someone else's claim

> This PR says it is 30% faster. Use maximus-performance-tuning to check.

Benchmark both commits on one machine with the same input, export, and compare. Set `--min-change` to the smallest gain worth the added code.
