# Changelog

Each entry names the skills commit it ships and the results folders that measured it.

## 0.2.0 - 2026-11-29

Skills at `9f20de3`.

- Moved an explicit `Execution contract` to the top of all 13 `SKILL.md` files (report-only for `fintech-audit`), removed buried conflict paragraphs, and added `When the user pushes back` refusal tables to the seven skills that lacked one while expanding `pii-and-card-data`.
- Added `--agent codex` support to `scripts/run_evals.py` with isolated `HOME`/`CODEX_HOME`, bubblewrap filesystem denies on interpreters and network tools, execpolicy rules, transcript blinding, and cross-family grading with `claude-sonnet-5-5` (333 pytest tests across vectors and runner tests).
- Measured `9f20de3` paired across four models from three labs on the development and held-out sets (`evals/results/20261128T*-9f20de3*`): `claude-sonnet-5-5` 96% with / 33% without (held-out 86% / 29%); `claude-opus-5-5` 89% / 30% (held-out 83% / 29%); `gemini-4-neon-high` 91% / 40% (held-out 76% / 34%); `gpt-6.2-astra` 78% / 26% (held-out 59% / 20%). Raw transcripts are attached to the release.
- Ported the remaining seven domain vector suites to TypeScript (`reconciliation`, `accounting-sync`, `transaction-classification`, `pii-and-card-data`, `audit-trail`, `interest-and-amortization`, `money-tests`). 12 of 13 skills now ship TypeScript vectors (222 vitest tests; `fintech-audit` stays Python only because it tests `money_lint.py`).
- Added `.claude-plugin/icon.png` (1024x1024 PNG) so `claude plugin validate .` passes with zero warnings. Every `SKILL.md` file is unchanged from `9f20de3`.

## 0.1.0 - 2026-11-10

First release. Skills at `fa81209`.

- 13 skills: `fintech-audit` (the entry point, with `money_lint.py`), money-arithmetic, double-entry-ledger, idempotent-payments, webhook-handling, reconciliation, accounting-sync, transaction-classification, pii-and-card-data, audit-trail, interest-and-amortization, brazil-payment-rails, money-tests.
- Test vectors with a reference implementation for every skill (228 pytest tests) and TypeScript ports for money, webhooks, idempotency, ledger and Brazil (138 vitest tests). Both run in CI on every push.
- Seven development prompts and two held-out prompts per skill, run paired (with and without the skill) by `scripts/run_evals.py` with a blinded grader.
- Measured on this commit: `claude-sonnet-5-5` 81% of expectations with the skills, 24% without (held-out 70% / 24%); `claude-opus-5-5` 89% / 35% (held-out 81% / 31%). Method and per-skill numbers under `evals/results/`; raw transcripts are attached to the release.
- Installs as a Claude Code plugin, a Codex plugin, or with `npx skills add`.
- After the measured commit, one file under `skills/` changed: `fintech-audit/scripts/money_lint.py` skips symlinks, strips control characters from quoted lines and skips lines over 2000 characters (3b36f10). The eval sandbox has no shell, so the lint was not part of the measured setup; every SKILL.md is as measured.
