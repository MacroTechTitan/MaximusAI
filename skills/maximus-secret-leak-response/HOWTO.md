# HOWTO — maximus-secret-leak-response

## 1. "I just pushed a key"

> I pushed a Stripe key to a public repo ten minutes ago. Use maximus-secret-leak-response.

Revoke first, then steps 6 to 10. Do not start with a history rewrite.

## 2. Before making a repo public

```bash
git clone <repo-url> check && cd check
python3 /path/to/leak_triage.py .
```

Use a fresh full clone so you see what strangers would see. Then search by hand for passwords, hostnames, and customer data. Pull request text and issues become public too, and this scan does not read them.

## 3. Scan by hand with Gitleaks

```bash
gitleaks git . --redact -v    # history
gitleaks dir . --redact -v    # files on disk, including ignored ones
```

## 4. Pre-commit hook

```yaml
repos:
  - repo: https://github.com/gitleaks/gitleaks
    rev: v8.30.1
    hooks:
      - id: gitleaks
```

Run `pre-commit install` once per clone. A hook can be skipped, so keep the CI scan as well.

## 5. CI

Check out with `fetch-depth: 0`, install a pinned scanner version, verify its checksum, and run the history scan with `--redact`. Do not upload the report.
