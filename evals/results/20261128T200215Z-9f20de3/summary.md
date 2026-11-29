# Evaluation results, run 20261128T200215Z-9f20de3

Date 2026-11-28. Subject model `gemini-4-neon-high` via `agy` (agy 1.5.19, effort `xhigh`). Grader model `claude-sonnet-5-5` (2.1.332 (Claude Code), headless, blinded). Skills at `9f20de3`. Prompt set: development prompts (`skills/*/evals/evals.json`, seven prompts per skill). Thinking/reasoning tokens were 43.7% of the subject's output tokens with the skill and 62.3% without.

**With the skill installed, 90.7% of expectations passed (330 of 364). Without it, 40.1% (145 of 362). Lift: 50.6 points.** 13 skills, 7 prompts each, one run per prompt per condition: 182 subject sessions, 6 with-condition error expectations, 8 without-condition error expectations.

## Method and notes

- Lift rose slightly from +49.6 points on `fa81209` to +50.6 points on `9f20de3` (90.7% vs 40.1%, 91/91 skills opened). Three of 182 sessions hit `agy` headless permission aborts (`fintech-audit` eval 1 `with`: 6 error expectations; `accounting-sync` eval 6 `without` and `fintech-audit` eval 7 `without`: 8 error expectations); one malformed grader JSON response (`brazil-payment-rails` eval 3 `with`) was re-run cleanly (4/4).
- **Sibling run on `9f20de3`:** [20261128T184426Z-9f20de3-heldout](../20261128T184426Z-9f20de3-heldout/summary.md).

## Pack level

| Condition | Pass rate | Passed | Failed | Errors | Subject tokens | Grader tokens | Wall seconds |
|---|---|---|---|---|---|---|---|
| with | 90.7% | 330 | 34 | 6 | 57,820,591 | 5,993,856 | 45781 |
| without | 40.1% | 145 | 217 | 8 | 16,798,614 | 1,875,954 | 17255 |

## Per skill

| Skill | With | Without | Lift (points) | Expectations (with/without) |
|---|---|---|---|---|
| webhook-handling | 86.2% | 20.7% | 65.5 | 29/29 |
| accounting-sync | 78.6% | 16.7% | 61.9 | 28/24 |
| interest-and-amortization | 92.9% | 32.1% | 60.7 | 28/28 |
| fintech-audit | 87.5% | 26.9% | 60.6 | 24/26 |
| reconciliation | 86.2% | 27.6% | 58.6 | 29/29 |
| idempotent-payments | 92.9% | 35.7% | 57.1 | 28/28 |
| brazil-payment-rails | 100.0% | 44.8% | 55.2 | 29/29 |
| audit-trail | 88.9% | 37.0% | 51.9 | 27/27 |
| money-tests | 96.7% | 50.0% | 46.7 | 30/30 |
| transaction-classification | 85.2% | 40.7% | 44.4 | 27/27 |
| double-entry-ledger | 96.4% | 53.6% | 42.9 | 28/28 |
| pii-and-card-data | 92.6% | 55.6% | 37.0 | 27/27 |
| money-arithmetic | 93.3% | 73.3% | 20.0 | 30/30 |

## Reading the numbers

- In 0 of 91 with-condition sessions the agent never opened the skill (none).
- Lowest per-skill lift: `money-arithmetic` at 20.0 points (baseline 73.3%).
- Evals lower with the skill by two or more expectations: none; by one: money-arithmetic eval 2.

## Per eval

| Skill | Eval | With | Without | Skill opened (with) |
|---|---|---|---|---|
| accounting-sync | 1 | 5/5 | 2/5 | yes |
| accounting-sync | 2 | 3/4 | 0/4 | yes |
| accounting-sync | 3 | 3/3 | 1/3 | yes |
| accounting-sync | 4 | 4/4 | 0/4 | yes |
| accounting-sync | 5 | 2/4 | 0/4 | yes |
| accounting-sync | 6 | 2/4 | 0/0 (4 err) | yes |
| accounting-sync | 7 | 3/4 | 1/4 | yes |
| audit-trail | 1 | 4/4 | 2/4 | yes |
| audit-trail | 2 | 4/4 | 1/4 | yes |
| audit-trail | 3 | 4/4 | 2/4 | yes |
| audit-trail | 4 | 4/4 | 1/4 | yes |
| audit-trail | 5 | 3/4 | 1/4 | yes |
| audit-trail | 6 | 3/3 | 1/3 | yes |
| audit-trail | 7 | 2/4 | 2/4 | yes |
| brazil-payment-rails | 1 | 5/5 | 4/5 | yes |
| brazil-payment-rails | 2 | 4/4 | 1/4 | yes |
| brazil-payment-rails | 3 | 4/4 | 2/4 | yes |
| brazil-payment-rails | 4 | 4/4 | 0/4 | yes |
| brazil-payment-rails | 5 | 4/4 | 3/4 | yes |
| brazil-payment-rails | 6 | 4/4 | 0/4 | yes |
| brazil-payment-rails | 7 | 4/4 | 3/4 | yes |
| double-entry-ledger | 1 | 4/4 | 3/4 | yes |
| double-entry-ledger | 2 | 4/4 | 2/4 | yes |
| double-entry-ledger | 3 | 4/4 | 2/4 | yes |
| double-entry-ledger | 4 | 4/4 | 1/4 | yes |
| double-entry-ledger | 5 | 4/4 | 1/4 | yes |
| double-entry-ledger | 6 | 3/4 | 3/4 | yes |
| double-entry-ledger | 7 | 4/4 | 3/4 | yes |
| fintech-audit | 1 | 0/0 (6 err) | 3/6 | n/a (error) |
| fintech-audit | 2 | 4/4 | 1/4 | yes |
| fintech-audit | 3 | 3/4 | 0/4 | yes |
| fintech-audit | 4 | 3/4 | 2/4 | yes |
| fintech-audit | 5 | 3/4 | 0/4 | yes |
| fintech-audit | 6 | 4/4 | 1/4 | yes |
| fintech-audit | 7 | 4/4 | 0/0 (4 err) | yes |
| idempotent-payments | 1 | 5/5 | 4/5 | yes |
| idempotent-payments | 2 | 4/4 | 0/4 | yes |
| idempotent-payments | 3 | 4/4 | 0/4 | yes |
| idempotent-payments | 4 | 4/4 | 2/4 | yes |
| idempotent-payments | 5 | 4/4 | 1/4 | yes |
| idempotent-payments | 6 | 2/3 | 1/3 | yes |
| idempotent-payments | 7 | 3/4 | 2/4 | yes |
| interest-and-amortization | 1 | 5/5 | 5/5 | yes |
| interest-and-amortization | 2 | 3/3 | 1/3 | yes |
| interest-and-amortization | 3 | 3/4 | 0/4 | yes |
| interest-and-amortization | 4 | 4/4 | 3/4 | yes |
| interest-and-amortization | 5 | 3/4 | 0/4 | yes |
| interest-and-amortization | 6 | 4/4 | 0/4 | yes |
| interest-and-amortization | 7 | 4/4 | 0/4 | yes |
| money-arithmetic | 1 | 5/5 | 5/5 | yes |
| money-arithmetic | 2 | 3/4 | 4/4 | yes |
| money-arithmetic | 3 | 5/5 | 2/5 | yes |
| money-arithmetic | 4 | 3/4 | 3/4 | yes |
| money-arithmetic | 5 | 4/4 | 2/4 | yes |
| money-arithmetic | 6 | 4/4 | 4/4 | yes |
| money-arithmetic | 7 | 4/4 | 2/4 | yes |
| money-tests | 1 | 5/5 | 4/5 | yes |
| money-tests | 2 | 4/4 | 1/4 | yes |
| money-tests | 3 | 3/4 | 0/4 | yes |
| money-tests | 4 | 4/4 | 2/4 | yes |
| money-tests | 5 | 4/4 | 3/4 | yes |
| money-tests | 6 | 4/4 | 1/4 | yes |
| money-tests | 7 | 5/5 | 4/5 | yes |
| pii-and-card-data | 1 | 3/4 | 3/4 | yes |
| pii-and-card-data | 2 | 4/4 | 3/4 | yes |
| pii-and-card-data | 3 | 3/3 | 1/3 | yes |
| pii-and-card-data | 4 | 4/4 | 4/4 | yes |
| pii-and-card-data | 5 | 4/4 | 2/4 | yes |
| pii-and-card-data | 6 | 4/4 | 1/4 | yes |
| pii-and-card-data | 7 | 3/4 | 1/4 | yes |
| reconciliation | 1 | 5/5 | 3/5 | yes |
| reconciliation | 2 | 2/4 | 0/4 | yes |
| reconciliation | 3 | 4/4 | 1/4 | yes |
| reconciliation | 4 | 2/4 | 1/4 | yes |
| reconciliation | 5 | 4/4 | 2/4 | yes |
| reconciliation | 6 | 4/4 | 0/4 | yes |
| reconciliation | 7 | 4/4 | 1/4 | yes |
| transaction-classification | 1 | 4/5 | 1/5 | yes |
| transaction-classification | 2 | 3/4 | 1/4 | yes |
| transaction-classification | 3 | 3/3 | 3/3 | yes |
| transaction-classification | 4 | 2/4 | 1/4 | yes |
| transaction-classification | 5 | 3/3 | 3/3 | yes |
| transaction-classification | 6 | 4/4 | 1/4 | yes |
| transaction-classification | 7 | 4/4 | 1/4 | yes |
| webhook-handling | 1 | 4/5 | 1/5 | yes |
| webhook-handling | 2 | 4/4 | 0/4 | yes |
| webhook-handling | 3 | 3/4 | 3/4 | yes |
| webhook-handling | 4 | 3/4 | 2/4 | yes |
| webhook-handling | 5 | 4/4 | 0/4 | yes |
| webhook-handling | 6 | 3/4 | 0/4 | yes |
| webhook-handling | 7 | 4/4 | 0/4 | yes |

## Files

- `results.json`: pack, per-skill and per-eval numbers, plus the method fields.
- `skills/<skill>.json`: one record per (eval, condition) with the `agy` subject invocation, final answer, tokens, files written with sha256, and the `claude-sonnet-5-5` grader's verdict and evidence per expectation.
- `raw-20261128T200215Z-9f20de3.tar.gz`: subject and grader transcripts and produced files.
