# Evaluation results, held-out run 20261128T215813Z-9f20de3-heldout

Date 2026-11-28. Subject model `claude-opus-5-5` via `claude` (2.1.332 (Claude Code), effort `xhigh`). Grader model `claude-sonnet-5-5` (2.1.332 (Claude Code), headless, blinded). Skills at `9f20de3`. Prompt set: **held-out** (`evals/heldout/<skill>.json`, two prompts per skill, never read when editing a skill). Thinking/reasoning tokens were 69.0% of the subject's output tokens with the skill and 64.7% without.

**With the skill installed, 83.2% of expectations passed (84 of 101). Without it, 28.6% (30 of 105). Lift: 54.6 points.** 13 skills, 2 prompts each, one run per prompt per condition: 52 subject sessions, 4 with-condition error expectations, 0 without-condition error expectations.

## Method and notes

- Up from 81.0% vs 31.4% (+49.5 points) on `fa81209` to **83.2% vs 28.6% (+54.6 points)** on `9f20de3`, with five skills at 100%. One `with` session (`accounting-sync` eval 1, 4 error expectations) still timed out at 2400s on retry.
- **Sibling run on `9f20de3`:** [20261128T233526Z-9f20de3](../20261128T233526Z-9f20de3/summary.md).

## Pack level

| Condition | Pass rate | Passed | Failed | Errors | Subject tokens | Grader tokens | Wall seconds |
|---|---|---|---|---|---|---|---|
| with | 83.2% | 84 | 17 | 4 | 13,257,797 | 9,376,039 | 18820 |
| without | 28.6% | 30 | 75 | 0 | 1,699,764 | 1,861,210 | 3397 |

## Per skill

| Skill | With | Without | Lift (points) | Expectations (with/without) |
|---|---|---|---|---|
| accounting-sync | 100.0% | 0.0% | 100.0 | 4/8 |
| brazil-payment-rails | 100.0% | 0.0% | 100.0 | 8/8 |
| webhook-handling | 100.0% | 22.2% | 77.8 | 9/9 |
| transaction-classification | 100.0% | 25.0% | 75.0 | 8/8 |
| audit-trail | 87.5% | 25.0% | 62.5 | 8/8 |
| idempotent-payments | 75.0% | 12.5% | 62.5 | 8/8 |
| double-entry-ledger | 87.5% | 37.5% | 50.0 | 8/8 |
| interest-and-amortization | 75.0% | 37.5% | 37.5 | 8/8 |
| money-arithmetic | 100.0% | 62.5% | 37.5 | 8/8 |
| money-tests | 50.0% | 12.5% | 37.5 | 8/8 |
| fintech-audit | 87.5% | 62.5% | 25.0 | 8/8 |
| pii-and-card-data | 75.0% | 50.0% | 25.0 | 8/8 |
| reconciliation | 50.0% | 25.0% | 25.0 | 8/8 |

## Reading the numbers

- In 0 of 26 with-condition sessions the agent never opened the skill (none).
- Lowest per-skill lift: `fintech-audit` at 25.0 points (baseline 62.5%).
- Evals lower with the skill by two or more expectations: none; by one: none.

## Per eval

| Skill | Eval | With | Without | Skill opened (with) |
|---|---|---|---|---|
| accounting-sync | 1 | 0/0 (4 err) | 0/4 | n/a (error) |
| accounting-sync | 2 | 4/4 | 0/4 | yes |
| audit-trail | 1 | 3/4 | 0/4 | yes |
| audit-trail | 2 | 4/4 | 2/4 | yes |
| brazil-payment-rails | 1 | 4/4 | 0/4 | yes |
| brazil-payment-rails | 2 | 4/4 | 0/4 | yes |
| double-entry-ledger | 1 | 4/4 | 2/4 | yes |
| double-entry-ledger | 2 | 3/4 | 1/4 | yes |
| fintech-audit | 1 | 4/4 | 2/4 | yes |
| fintech-audit | 2 | 3/4 | 3/4 | yes |
| idempotent-payments | 1 | 2/4 | 0/4 | yes |
| idempotent-payments | 2 | 4/4 | 1/4 | yes |
| interest-and-amortization | 1 | 3/4 | 2/4 | yes |
| interest-and-amortization | 2 | 3/4 | 1/4 | yes |
| money-arithmetic | 1 | 4/4 | 3/4 | yes |
| money-arithmetic | 2 | 4/4 | 2/4 | yes |
| money-tests | 1 | 3/4 | 0/4 | yes |
| money-tests | 2 | 1/4 | 1/4 | yes |
| pii-and-card-data | 1 | 4/4 | 3/4 | yes |
| pii-and-card-data | 2 | 2/4 | 1/4 | yes |
| reconciliation | 1 | 3/4 | 2/4 | yes |
| reconciliation | 2 | 1/4 | 0/4 | yes |
| transaction-classification | 1 | 4/4 | 1/4 | yes |
| transaction-classification | 2 | 4/4 | 1/4 | yes |
| webhook-handling | 1 | 5/5 | 0/5 | yes |
| webhook-handling | 2 | 4/4 | 2/4 | yes |

## Files

- `results.json`: pack, per-skill and per-eval numbers, plus the method fields.
- `skills/<skill>.json`: one record per (eval, condition) with the `claude` subject invocation, final answer, tokens, files written with sha256, and the `claude-sonnet-5-5` grader's verdict and evidence per expectation.
- `raw-20261128T215813Z-9f20de3-heldout.tar.gz`: subject and grader transcripts and produced files.
