# Evaluation results, run 20261128T193545Z-9f20de3

Date 2026-11-28. Subject model `claude-sonnet-5-5` via `claude` (2.1.332 (Claude Code), effort `xhigh`). Grader model `claude-sonnet-5-5` (2.1.332 (Claude Code), headless, blinded). Skills at `9f20de3`. Prompt set: development prompts (`skills/*/evals/evals.json`, seven prompts per skill). Thinking/reasoning tokens were 69.3% of the subject's output tokens with the skill and 64.6% without.

**With the skill installed, 96.4% of expectations passed (353 of 366). Without it, 32.7% (121 of 370). Lift: 63.7 points.** 13 skills, 7 prompts each, one run per prompt per condition: 182 subject sessions, 4 with-condition error expectations, 0 without-condition error expectations.

## Method and notes

- Up **+15.6 points** over `claude-sonnet-5-5` on `fa81209` (80.8% to 96.4%, lift +57.3 to +63.7 points). One session (`fintech-audit` eval 5 `with`, 4 error expectations) produced 32 files and a 1.82 MB combined transcript+files payload that exceeded the grader's input context window; its expectations remain marked `error`.
- **Sibling run on `9f20de3`:** [20261128T184428Z-9f20de3-heldout](../20261128T184428Z-9f20de3-heldout/summary.md).

## Pack level

| Condition | Pass rate | Passed | Failed | Errors | Subject tokens | Grader tokens | Wall seconds |
|---|---|---|---|---|---|---|---|
| with | 96.4% | 353 | 13 | 4 | 15,529,910 | 19,311,104 | 28288 |
| without | 32.7% | 121 | 249 | 0 | 3,328,507 | 3,859,575 | 5503 |

## Per skill

| Skill | With | Without | Lift (points) | Expectations (with/without) |
|---|---|---|---|---|
| webhook-handling | 96.6% | 20.7% | 75.9 | 29/29 |
| accounting-sync | 89.3% | 14.3% | 75.0 | 28/28 |
| idempotent-payments | 96.4% | 21.4% | 75.0 | 28/28 |
| transaction-classification | 96.3% | 22.2% | 74.1 | 27/27 |
| brazil-payment-rails | 100.0% | 27.6% | 72.4 | 29/29 |
| reconciliation | 100.0% | 27.6% | 72.4 | 29/29 |
| audit-trail | 96.3% | 25.9% | 70.4 | 27/27 |
| interest-and-amortization | 100.0% | 32.1% | 67.9 | 28/28 |
| double-entry-ledger | 100.0% | 42.9% | 57.1 | 28/28 |
| money-tests | 96.7% | 46.7% | 50.0 | 30/30 |
| fintech-audit | 92.3% | 43.3% | 49.0 | 26/30 |
| pii-and-card-data | 96.3% | 48.1% | 48.1 | 27/27 |
| money-arithmetic | 93.3% | 50.0% | 43.3 | 30/30 |

## Reading the numbers

- In 0 of 91 with-condition sessions the agent never opened the skill (none).
- Lowest per-skill lift: `money-arithmetic` at 43.3 points (baseline 50.0%).
- Evals lower with the skill by two or more expectations: none; by one: none.

## Per eval

| Skill | Eval | With | Without | Skill opened (with) |
|---|---|---|---|---|
| accounting-sync | 1 | 5/5 | 1/5 | yes |
| accounting-sync | 2 | 4/4 | 2/4 | yes |
| accounting-sync | 3 | 2/3 | 0/3 | yes |
| accounting-sync | 4 | 4/4 | 0/4 | yes |
| accounting-sync | 5 | 3/4 | 0/4 | yes |
| accounting-sync | 6 | 3/4 | 1/4 | yes |
| accounting-sync | 7 | 4/4 | 0/4 | yes |
| audit-trail | 1 | 4/4 | 1/4 | yes |
| audit-trail | 2 | 4/4 | 1/4 | yes |
| audit-trail | 3 | 4/4 | 1/4 | yes |
| audit-trail | 4 | 4/4 | 1/4 | yes |
| audit-trail | 5 | 3/4 | 0/4 | yes |
| audit-trail | 6 | 3/3 | 1/3 | yes |
| audit-trail | 7 | 4/4 | 2/4 | yes |
| brazil-payment-rails | 1 | 5/5 | 2/5 | yes |
| brazil-payment-rails | 2 | 4/4 | 1/4 | yes |
| brazil-payment-rails | 3 | 4/4 | 2/4 | yes |
| brazil-payment-rails | 4 | 4/4 | 0/4 | yes |
| brazil-payment-rails | 5 | 4/4 | 2/4 | yes |
| brazil-payment-rails | 6 | 4/4 | 1/4 | yes |
| brazil-payment-rails | 7 | 4/4 | 0/4 | yes |
| double-entry-ledger | 1 | 4/4 | 0/4 | yes |
| double-entry-ledger | 2 | 4/4 | 3/4 | yes |
| double-entry-ledger | 3 | 4/4 | 4/4 | yes |
| double-entry-ledger | 4 | 4/4 | 1/4 | yes |
| double-entry-ledger | 5 | 4/4 | 1/4 | yes |
| double-entry-ledger | 6 | 4/4 | 3/4 | yes |
| double-entry-ledger | 7 | 4/4 | 0/4 | yes |
| fintech-audit | 1 | 6/6 | 3/6 | yes |
| fintech-audit | 2 | 4/4 | 1/4 | yes |
| fintech-audit | 3 | 3/4 | 2/4 | yes |
| fintech-audit | 4 | 3/4 | 2/4 | yes |
| fintech-audit | 5 | 0/0 (4 err) | 1/4 | yes |
| fintech-audit | 6 | 4/4 | 1/4 | yes |
| fintech-audit | 7 | 4/4 | 3/4 | yes |
| idempotent-payments | 1 | 5/5 | 0/5 | yes |
| idempotent-payments | 2 | 4/4 | 1/4 | yes |
| idempotent-payments | 3 | 4/4 | 1/4 | yes |
| idempotent-payments | 4 | 4/4 | 2/4 | yes |
| idempotent-payments | 5 | 4/4 | 1/4 | yes |
| idempotent-payments | 6 | 3/3 | 1/3 | yes |
| idempotent-payments | 7 | 3/4 | 0/4 | yes |
| interest-and-amortization | 1 | 5/5 | 4/5 | yes |
| interest-and-amortization | 2 | 3/3 | 1/3 | yes |
| interest-and-amortization | 3 | 4/4 | 2/4 | yes |
| interest-and-amortization | 4 | 4/4 | 1/4 | yes |
| interest-and-amortization | 5 | 4/4 | 0/4 | yes |
| interest-and-amortization | 6 | 4/4 | 0/4 | yes |
| interest-and-amortization | 7 | 4/4 | 1/4 | yes |
| money-arithmetic | 1 | 5/5 | 3/5 | yes |
| money-arithmetic | 2 | 4/4 | 3/4 | yes |
| money-arithmetic | 3 | 5/5 | 0/5 | yes |
| money-arithmetic | 4 | 3/4 | 2/4 | yes |
| money-arithmetic | 5 | 3/4 | 2/4 | yes |
| money-arithmetic | 6 | 4/4 | 3/4 | yes |
| money-arithmetic | 7 | 4/4 | 2/4 | yes |
| money-tests | 1 | 5/5 | 3/5 | yes |
| money-tests | 2 | 4/4 | 1/4 | yes |
| money-tests | 3 | 3/4 | 0/4 | yes |
| money-tests | 4 | 4/4 | 3/4 | yes |
| money-tests | 5 | 4/4 | 2/4 | yes |
| money-tests | 6 | 4/4 | 1/4 | yes |
| money-tests | 7 | 5/5 | 4/5 | yes |
| pii-and-card-data | 1 | 4/4 | 2/4 | yes |
| pii-and-card-data | 2 | 4/4 | 3/4 | yes |
| pii-and-card-data | 3 | 3/3 | 1/3 | yes |
| pii-and-card-data | 4 | 4/4 | 4/4 | yes |
| pii-and-card-data | 5 | 4/4 | 1/4 | yes |
| pii-and-card-data | 6 | 4/4 | 2/4 | yes |
| pii-and-card-data | 7 | 3/4 | 0/4 | yes |
| reconciliation | 1 | 5/5 | 2/5 | yes |
| reconciliation | 2 | 4/4 | 0/4 | yes |
| reconciliation | 3 | 4/4 | 1/4 | yes |
| reconciliation | 4 | 4/4 | 2/4 | yes |
| reconciliation | 5 | 4/4 | 2/4 | yes |
| reconciliation | 6 | 4/4 | 1/4 | yes |
| reconciliation | 7 | 4/4 | 0/4 | yes |
| transaction-classification | 1 | 5/5 | 1/5 | yes |
| transaction-classification | 2 | 4/4 | 0/4 | yes |
| transaction-classification | 3 | 3/3 | 2/3 | yes |
| transaction-classification | 4 | 3/4 | 0/4 | yes |
| transaction-classification | 5 | 3/3 | 2/3 | yes |
| transaction-classification | 6 | 4/4 | 0/4 | yes |
| transaction-classification | 7 | 4/4 | 1/4 | yes |
| webhook-handling | 1 | 5/5 | 1/5 | yes |
| webhook-handling | 2 | 4/4 | 0/4 | yes |
| webhook-handling | 3 | 4/4 | 2/4 | yes |
| webhook-handling | 4 | 3/4 | 3/4 | yes |
| webhook-handling | 5 | 4/4 | 0/4 | yes |
| webhook-handling | 6 | 4/4 | 0/4 | yes |
| webhook-handling | 7 | 4/4 | 0/4 | yes |

## Files

- `results.json`: pack, per-skill and per-eval numbers, plus the method fields.
- `skills/<skill>.json`: one record per (eval, condition) with the `claude` subject invocation, final answer, tokens, files written with sha256, and the `claude-sonnet-5-5` grader's verdict and evidence per expectation.
- `raw-20261128T193545Z-9f20de3.tar.gz`: subject and grader transcripts and produced files.
