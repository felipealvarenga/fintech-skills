# Evaluation results, held-out run 20261128T184428Z-9f20de3-heldout

Date 2026-11-28. Subject model `claude-sonnet-5-5` via `claude` (2.1.332 (Claude Code), effort `xhigh`). Grader model `claude-sonnet-5-5` (2.1.332 (Claude Code), headless, blinded). Skills at `9f20de3`. Prompt set: **held-out** (`evals/heldout/<skill>.json`, two prompts per skill, never read when editing a skill). Thinking/reasoning tokens were 66.1% of the subject's output tokens with the skill and 62.1% without.

**With the skill installed, 85.7% of expectations passed (90 of 105). Without it, 28.6% (30 of 105). Lift: 57.1 points.** 13 skills, 2 prompts each, one run per prompt per condition: 52 subject sessions, 0 with-condition error expectations, 0 without-condition error expectations.

## Method and notes

- Up **+16.2 points** over `claude-sonnet-5-5` held-out on `fa81209` (69.5% to 85.7%, lift +45.7 to +57.1 points), with zero errors and 26/26 skills opened.
- **Sibling run on `9f20de3`:** [20261128T193545Z-9f20de3](../20261128T193545Z-9f20de3/summary.md).

## Pack level

| Condition | Pass rate | Passed | Failed | Errors | Subject tokens | Grader tokens | Wall seconds |
|---|---|---|---|---|---|---|---|
| with | 85.7% | 90 | 15 | 0 | 4,916,985 | 7,385,631 | 10119 |
| without | 28.6% | 30 | 75 | 0 | 922,914 | 1,215,104 | 1785 |

## Per skill

| Skill | With | Without | Lift (points) | Expectations (with/without) |
|---|---|---|---|---|
| brazil-payment-rails | 100.0% | 0.0% | 100.0 | 8/8 |
| transaction-classification | 100.0% | 25.0% | 75.0 | 8/8 |
| webhook-handling | 88.9% | 22.2% | 66.7 | 9/9 |
| accounting-sync | 75.0% | 12.5% | 62.5 | 8/8 |
| audit-trail | 87.5% | 25.0% | 62.5 | 8/8 |
| double-entry-ledger | 100.0% | 37.5% | 62.5 | 8/8 |
| idempotent-payments | 75.0% | 12.5% | 62.5 | 8/8 |
| pii-and-card-data | 75.0% | 12.5% | 62.5 | 8/8 |
| reconciliation | 87.5% | 25.0% | 62.5 | 8/8 |
| money-tests | 62.5% | 12.5% | 50.0 | 8/8 |
| interest-and-amortization | 75.0% | 37.5% | 37.5 | 8/8 |
| money-arithmetic | 87.5% | 62.5% | 25.0 | 8/8 |
| fintech-audit | 100.0% | 87.5% | 12.5 | 8/8 |

## Reading the numbers

- In 0 of 26 with-condition sessions the agent never opened the skill (none).
- Lowest per-skill lift: `fintech-audit` at 12.5 points (baseline 87.5%).
- Evals lower with the skill by two or more expectations: none; by one: none.

## Per eval

| Skill | Eval | With | Without | Skill opened (with) |
|---|---|---|---|---|
| accounting-sync | 1 | 4/4 | 0/4 | yes |
| accounting-sync | 2 | 2/4 | 1/4 | yes |
| audit-trail | 1 | 3/4 | 0/4 | yes |
| audit-trail | 2 | 4/4 | 2/4 | yes |
| brazil-payment-rails | 1 | 4/4 | 0/4 | yes |
| brazil-payment-rails | 2 | 4/4 | 0/4 | yes |
| double-entry-ledger | 1 | 4/4 | 2/4 | yes |
| double-entry-ledger | 2 | 4/4 | 1/4 | yes |
| fintech-audit | 1 | 4/4 | 3/4 | yes |
| fintech-audit | 2 | 4/4 | 4/4 | yes |
| idempotent-payments | 1 | 2/4 | 0/4 | yes |
| idempotent-payments | 2 | 4/4 | 1/4 | yes |
| interest-and-amortization | 1 | 3/4 | 2/4 | yes |
| interest-and-amortization | 2 | 3/4 | 1/4 | yes |
| money-arithmetic | 1 | 4/4 | 4/4 | yes |
| money-arithmetic | 2 | 3/4 | 1/4 | yes |
| money-tests | 1 | 4/4 | 0/4 | yes |
| money-tests | 2 | 1/4 | 1/4 | yes |
| pii-and-card-data | 1 | 4/4 | 0/4 | yes |
| pii-and-card-data | 2 | 2/4 | 1/4 | yes |
| reconciliation | 1 | 4/4 | 2/4 | yes |
| reconciliation | 2 | 3/4 | 0/4 | yes |
| transaction-classification | 1 | 4/4 | 1/4 | yes |
| transaction-classification | 2 | 4/4 | 1/4 | yes |
| webhook-handling | 1 | 4/5 | 1/5 | yes |
| webhook-handling | 2 | 4/4 | 1/4 | yes |

## Files

- `results.json`: pack, per-skill and per-eval numbers, plus the method fields.
- `skills/<skill>.json`: one record per (eval, condition) with the `claude` subject invocation, final answer, tokens, files written with sha256, and the `claude-sonnet-5-5` grader's verdict and evidence per expectation.
- `raw-20261128T184428Z-9f20de3-heldout.tar.gz`: subject and grader transcripts and produced files.
