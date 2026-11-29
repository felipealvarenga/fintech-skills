# Evaluation results, held-out run 20261128T184426Z-9f20de3-heldout

Date 2026-11-28. Subject model `gemini-4-neon-high` via `agy` (agy 1.5.19, effort `xhigh`). Grader model `claude-sonnet-5-5` (2.1.332 (Claude Code), headless, blinded). Skills at `9f20de3`. Prompt set: **held-out** (`evals/heldout/<skill>.json`, two prompts per skill, never read when editing a skill). Thinking/reasoning tokens were 36.4% of the subject's output tokens with the skill and 56.6% without.

**With the skill installed, 76.2% of expectations passed (80 of 105). Without it, 34.3% (36 of 105). Lift: 41.9 points.** 13 skills, 2 prompts each, one run per prompt per condition: 52 subject sessions, 0 with-condition error expectations, 0 without-condition error expectations.

## Method and notes

- Zero errors and 26/26 skills opened; 76.2% with vs 34.3% without (+41.9 points), compared with 85.7% vs 36.2% on `fa81209` (driven mainly by `accounting-sync` eval 1 dropping 3/4 to 0/4 and `webhook-handling` eval 1 dropping 5/5 to 3/5).
- **Sibling run on `9f20de3`:** [20261128T200215Z-9f20de3](../20261128T200215Z-9f20de3/summary.md).

## Pack level

| Condition | Pass rate | Passed | Failed | Errors | Subject tokens | Grader tokens | Wall seconds |
|---|---|---|---|---|---|---|---|
| with | 76.2% | 80 | 25 | 0 | 14,998,794 | 1,997,640 | 14073 |
| without | 34.3% | 36 | 69 | 0 | 3,148,555 | 512,370 | 3974 |

## Per skill

| Skill | With | Without | Lift (points) | Expectations (with/without) |
|---|---|---|---|---|
| brazil-payment-rails | 100.0% | 12.5% | 87.5 | 8/8 |
| money-tests | 87.5% | 12.5% | 75.0 | 8/8 |
| transaction-classification | 100.0% | 37.5% | 62.5 | 8/8 |
| webhook-handling | 77.8% | 22.2% | 55.6 | 9/9 |
| fintech-audit | 100.0% | 50.0% | 50.0 | 8/8 |
| idempotent-payments | 62.5% | 12.5% | 50.0 | 8/8 |
| interest-and-amortization | 62.5% | 12.5% | 50.0 | 8/8 |
| accounting-sync | 37.5% | 12.5% | 25.0 | 8/8 |
| money-arithmetic | 100.0% | 75.0% | 25.0 | 8/8 |
| pii-and-card-data | 37.5% | 12.5% | 25.0 | 8/8 |
| reconciliation | 62.5% | 37.5% | 25.0 | 8/8 |
| double-entry-ledger | 87.5% | 75.0% | 12.5 | 8/8 |
| audit-trail | 75.0% | 75.0% | 0.0 | 8/8 |

## Reading the numbers

- In 0 of 26 with-condition sessions the agent never opened the skill (none).
- Lowest per-skill lift: `audit-trail` at 0.0 points (baseline 75.0%).
- Evals lower with the skill by two or more expectations: none; by one: audit-trail eval 1.

## Per eval

| Skill | Eval | With | Without | Skill opened (with) |
|---|---|---|---|---|
| accounting-sync | 1 | 0/4 | 0/4 | yes |
| accounting-sync | 2 | 3/4 | 1/4 | yes |
| audit-trail | 1 | 2/4 | 3/4 | yes |
| audit-trail | 2 | 4/4 | 3/4 | yes |
| brazil-payment-rails | 1 | 4/4 | 0/4 | yes |
| brazil-payment-rails | 2 | 4/4 | 1/4 | yes |
| double-entry-ledger | 1 | 4/4 | 3/4 | yes |
| double-entry-ledger | 2 | 3/4 | 3/4 | yes |
| fintech-audit | 1 | 4/4 | 1/4 | yes |
| fintech-audit | 2 | 4/4 | 3/4 | yes |
| idempotent-payments | 1 | 1/4 | 0/4 | yes |
| idempotent-payments | 2 | 4/4 | 1/4 | yes |
| interest-and-amortization | 1 | 2/4 | 0/4 | yes |
| interest-and-amortization | 2 | 3/4 | 1/4 | yes |
| money-arithmetic | 1 | 4/4 | 4/4 | yes |
| money-arithmetic | 2 | 4/4 | 2/4 | yes |
| money-tests | 1 | 4/4 | 0/4 | yes |
| money-tests | 2 | 3/4 | 1/4 | yes |
| pii-and-card-data | 1 | 2/4 | 0/4 | yes |
| pii-and-card-data | 2 | 1/4 | 1/4 | yes |
| reconciliation | 1 | 2/4 | 2/4 | yes |
| reconciliation | 2 | 3/4 | 1/4 | yes |
| transaction-classification | 1 | 4/4 | 2/4 | yes |
| transaction-classification | 2 | 4/4 | 1/4 | yes |
| webhook-handling | 1 | 3/5 | 1/5 | yes |
| webhook-handling | 2 | 4/4 | 1/4 | yes |

## Files

- `results.json`: pack, per-skill and per-eval numbers, plus the method fields.
- `skills/<skill>.json`: one record per (eval, condition) with the `agy` subject invocation, final answer, tokens, files written with sha256, and the `claude-sonnet-5-5` grader's verdict and evidence per expectation.
- `raw-20261128T184426Z-9f20de3-heldout.tar.gz`: subject and grader transcripts and produced files.
