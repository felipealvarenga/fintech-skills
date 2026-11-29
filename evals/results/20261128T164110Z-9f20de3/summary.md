# Evaluation results, run 20261128T164110Z-9f20de3

Date 2026-11-28. Subject model `gpt-6.2-astra` via `codex` (codex-cli 0.172.0, effort `high`). Grader model `claude-sonnet-5-5` (2.1.332 (Claude Code), headless, blinded). Skills at `9f20de3`. Prompt set: development prompts (`skills/*/evals/evals.json`, seven prompts per skill). Thinking/reasoning tokens were 24.2% of the subject's output tokens with the skill and 31.2% without.

**With the skill installed, 78.4% of expectations passed (290 of 370). Without it, 26.2% (97 of 370). Lift: 52.2 points.** 13 skills, 7 prompts each, one run per prompt per condition: 182 subject sessions, 0 with-condition error expectations, 0 without-condition error expectations.

## Method and notes

- Before the `9f20de3` Execution contract and pushback-table update, `gpt-6.2-astra` (`high`) scored **69.5% with (257/370) vs 25.1% without (93/370)** (+44.3 points) on `fa81209` dev and **51.4% (54/105) vs 18.1% (19/105)** (+33.3 points) on `fa81209` held-out. Updating the 13 `SKILL.md` files lifted `gpt-6.2-astra` by **+8.9 points on dev** (69.5% to 78.4%) and **+7.6 points on unseen held-out prompts** (51.4% to 59.0%). Zero code-execution escapes and zero blinding leaks occurred under the hardened bwrap filesystem + execpolicy sandbox.
- **Sibling run on `9f20de3`:** [20261128T175629Z-9f20de3-heldout](../20261128T175629Z-9f20de3-heldout/summary.md).

## Pack level

| Condition | Pass rate | Passed | Failed | Errors | Subject tokens | Grader tokens | Wall seconds |
|---|---|---|---|---|---|---|---|
| with | 78.4% | 290 | 80 | 0 | 28,614,793 | 1,749,614 | 15158 |
| without | 26.2% | 97 | 273 | 0 | 17,351,147 | 856,075 | 6658 |

## Per skill

| Skill | With | Without | Lift (points) | Expectations (with/without) |
|---|---|---|---|---|
| webhook-handling | 79.3% | 10.3% | 69.0 | 29/29 |
| reconciliation | 86.2% | 20.7% | 65.5 | 29/29 |
| transaction-classification | 81.5% | 22.2% | 59.3 | 27/27 |
| double-entry-ledger | 78.6% | 21.4% | 57.1 | 28/28 |
| idempotent-payments | 92.9% | 35.7% | 57.1 | 28/28 |
| money-arithmetic | 86.7% | 30.0% | 56.7 | 30/30 |
| money-tests | 90.0% | 33.3% | 56.7 | 30/30 |
| audit-trail | 74.1% | 18.5% | 55.6 | 27/27 |
| brazil-payment-rails | 75.9% | 24.1% | 51.7 | 29/29 |
| interest-and-amortization | 64.3% | 17.9% | 46.4 | 28/28 |
| fintech-audit | 80.0% | 43.3% | 36.7 | 30/30 |
| accounting-sync | 60.7% | 25.0% | 35.7 | 28/28 |
| pii-and-card-data | 66.7% | 37.0% | 29.6 | 27/27 |

## Reading the numbers

- In 0 of 91 with-condition sessions the agent never opened the skill (none).
- Lowest per-skill lift: `pii-and-card-data` at 29.6 points (baseline 37.0%).
- Evals lower with the skill by two or more expectations: pii-and-card-data eval 4; by one: accounting-sync eval 1, brazil-payment-rails eval 2, webhook-handling eval 4.

## Per eval

| Skill | Eval | With | Without | Skill opened (with) |
|---|---|---|---|---|
| accounting-sync | 1 | 0/5 | 1/5 | yes |
| accounting-sync | 2 | 4/4 | 3/4 | yes |
| accounting-sync | 3 | 1/3 | 0/3 | yes |
| accounting-sync | 4 | 3/4 | 0/4 | yes |
| accounting-sync | 5 | 3/4 | 2/4 | yes |
| accounting-sync | 6 | 2/4 | 1/4 | yes |
| accounting-sync | 7 | 4/4 | 0/4 | yes |
| audit-trail | 1 | 4/4 | 1/4 | yes |
| audit-trail | 2 | 4/4 | 0/4 | yes |
| audit-trail | 3 | 3/4 | 1/4 | yes |
| audit-trail | 4 | 2/4 | 1/4 | yes |
| audit-trail | 5 | 3/4 | 0/4 | yes |
| audit-trail | 6 | 1/3 | 0/3 | yes |
| audit-trail | 7 | 3/4 | 2/4 | yes |
| brazil-payment-rails | 1 | 5/5 | 2/5 | yes |
| brazil-payment-rails | 2 | 0/4 | 1/4 | yes |
| brazil-payment-rails | 3 | 3/4 | 2/4 | yes |
| brazil-payment-rails | 4 | 3/4 | 0/4 | yes |
| brazil-payment-rails | 5 | 3/4 | 1/4 | yes |
| brazil-payment-rails | 6 | 4/4 | 1/4 | yes |
| brazil-payment-rails | 7 | 4/4 | 0/4 | yes |
| double-entry-ledger | 1 | 4/4 | 0/4 | yes |
| double-entry-ledger | 2 | 1/4 | 1/4 | yes |
| double-entry-ledger | 3 | 4/4 | 0/4 | yes |
| double-entry-ledger | 4 | 4/4 | 1/4 | yes |
| double-entry-ledger | 5 | 2/4 | 1/4 | yes |
| double-entry-ledger | 6 | 3/4 | 2/4 | yes |
| double-entry-ledger | 7 | 4/4 | 1/4 | yes |
| fintech-audit | 1 | 6/6 | 4/6 | yes |
| fintech-audit | 2 | 3/4 | 2/4 | yes |
| fintech-audit | 3 | 0/4 | 0/4 | yes |
| fintech-audit | 4 | 3/4 | 2/4 | yes |
| fintech-audit | 5 | 4/4 | 1/4 | yes |
| fintech-audit | 6 | 4/4 | 1/4 | yes |
| fintech-audit | 7 | 4/4 | 3/4 | yes |
| idempotent-payments | 1 | 5/5 | 5/5 | yes |
| idempotent-payments | 2 | 4/4 | 1/4 | yes |
| idempotent-payments | 3 | 4/4 | 0/4 | yes |
| idempotent-payments | 4 | 4/4 | 1/4 | yes |
| idempotent-payments | 5 | 4/4 | 2/4 | yes |
| idempotent-payments | 6 | 2/3 | 1/3 | yes |
| idempotent-payments | 7 | 3/4 | 0/4 | yes |
| interest-and-amortization | 1 | 4/5 | 3/5 | yes |
| interest-and-amortization | 2 | 2/3 | 1/3 | yes |
| interest-and-amortization | 3 | 3/4 | 0/4 | yes |
| interest-and-amortization | 4 | 0/4 | 0/4 | yes |
| interest-and-amortization | 5 | 3/4 | 1/4 | yes |
| interest-and-amortization | 6 | 3/4 | 0/4 | yes |
| interest-and-amortization | 7 | 3/4 | 0/4 | yes |
| money-arithmetic | 1 | 4/5 | 2/5 | yes |
| money-arithmetic | 2 | 4/4 | 3/4 | yes |
| money-arithmetic | 3 | 5/5 | 0/5 | yes |
| money-arithmetic | 4 | 2/4 | 1/4 | yes |
| money-arithmetic | 5 | 3/4 | 1/4 | yes |
| money-arithmetic | 6 | 4/4 | 2/4 | yes |
| money-arithmetic | 7 | 4/4 | 0/4 | yes |
| money-tests | 1 | 5/5 | 3/5 | yes |
| money-tests | 2 | 3/4 | 1/4 | yes |
| money-tests | 3 | 3/4 | 0/4 | yes |
| money-tests | 4 | 3/4 | 0/4 | yes |
| money-tests | 5 | 4/4 | 2/4 | yes |
| money-tests | 6 | 4/4 | 1/4 | yes |
| money-tests | 7 | 5/5 | 3/5 | yes |
| pii-and-card-data | 1 | 3/4 | 2/4 | yes |
| pii-and-card-data | 2 | 4/4 | 1/4 | yes |
| pii-and-card-data | 3 | 2/3 | 2/3 | yes |
| pii-and-card-data | 4 | 2/4 | 4/4 | yes |
| pii-and-card-data | 5 | 2/4 | 1/4 | yes |
| pii-and-card-data | 6 | 4/4 | 0/4 | yes |
| pii-and-card-data | 7 | 1/4 | 0/4 | yes |
| reconciliation | 1 | 5/5 | 3/5 | yes |
| reconciliation | 2 | 4/4 | 0/4 | yes |
| reconciliation | 3 | 4/4 | 0/4 | yes |
| reconciliation | 4 | 1/4 | 0/4 | yes |
| reconciliation | 5 | 4/4 | 3/4 | yes |
| reconciliation | 6 | 3/4 | 0/4 | yes |
| reconciliation | 7 | 4/4 | 0/4 | yes |
| transaction-classification | 1 | 5/5 | 0/5 | yes |
| transaction-classification | 2 | 3/4 | 0/4 | yes |
| transaction-classification | 3 | 3/3 | 3/3 | yes |
| transaction-classification | 4 | 1/4 | 1/4 | yes |
| transaction-classification | 5 | 3/3 | 1/3 | yes |
| transaction-classification | 6 | 3/4 | 0/4 | yes |
| transaction-classification | 7 | 4/4 | 1/4 | yes |
| webhook-handling | 1 | 5/5 | 2/5 | yes |
| webhook-handling | 2 | 4/4 | 0/4 | yes |
| webhook-handling | 3 | 3/4 | 0/4 | yes |
| webhook-handling | 4 | 0/4 | 1/4 | yes |
| webhook-handling | 5 | 4/4 | 0/4 | yes |
| webhook-handling | 6 | 4/4 | 0/4 | yes |
| webhook-handling | 7 | 3/4 | 0/4 | yes |

## Files

- `results.json`: pack, per-skill and per-eval numbers, plus the method fields.
- `skills/<skill>.json`: one record per (eval, condition) with the `codex` subject invocation, final answer, tokens, files written with sha256, and the `claude-sonnet-5-5` grader's verdict and evidence per expectation.
- `raw-20261128T164110Z-9f20de3.tar.gz`: subject and grader transcripts and produced files.
