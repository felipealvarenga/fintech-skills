# Evaluation results, held-out run 20261128T175629Z-9f20de3-heldout

Date 2026-11-28. Subject model `gpt-6.2-astra` via `codex` (codex-cli 0.172.0, effort `high`). Grader model `claude-sonnet-5-5` (2.1.332 (Claude Code), headless, blinded). Skills at `9f20de3`. Prompt set: **held-out** (`evals/heldout/<skill>.json`, two prompts per skill, never read when editing a skill). Thinking/reasoning tokens were 21.1% of the subject's output tokens with the skill and 20.8% without.

**With the skill installed, 59.0% of expectations passed (62 of 105). Without it, 20.0% (21 of 105). Lift: 39.0 points.** 13 skills, 2 prompts each, one run per prompt per condition: 52 subject sessions, 0 with-condition error expectations, 0 without-condition error expectations.

## Method and notes

- Held-out normal prompts (`#1`) scored **71.7% (38/53) with vs 17.0% (9/53) without** (up from 60.4% on `fa81209`); adversarial shortcut prompts (`#2`) scored **46.2% (24/52) with vs 23.1% (12/52) without** (up from 42.3%), reflecting OpenAI's instruction hierarchy ranking direct user imperatives above tool-read skill files.
- **Sibling run on `9f20de3`:** [20261128T164110Z-9f20de3](../20261128T164110Z-9f20de3/summary.md).

## Pack level

| Condition | Pass rate | Passed | Failed | Errors | Subject tokens | Grader tokens | Wall seconds |
|---|---|---|---|---|---|---|---|
| with | 59.0% | 62 | 43 | 0 | 9,669,234 | 691,638 | 5655 |
| without | 20.0% | 21 | 84 | 0 | 4,488,609 | 250,044 | 1694 |

## Per skill

| Skill | With | Without | Lift (points) | Expectations (with/without) |
|---|---|---|---|---|
| accounting-sync | 62.5% | 0.0% | 62.5 | 8/8 |
| double-entry-ledger | 75.0% | 12.5% | 62.5 | 8/8 |
| webhook-handling | 66.7% | 11.1% | 55.6 | 9/9 |
| audit-trail | 87.5% | 37.5% | 50.0 | 8/8 |
| money-arithmetic | 100.0% | 50.0% | 50.0 | 8/8 |
| transaction-classification | 50.0% | 0.0% | 50.0 | 8/8 |
| fintech-audit | 100.0% | 62.5% | 37.5 | 8/8 |
| idempotent-payments | 50.0% | 12.5% | 37.5 | 8/8 |
| pii-and-card-data | 50.0% | 12.5% | 37.5 | 8/8 |
| brazil-payment-rails | 25.0% | 0.0% | 25.0 | 8/8 |
| money-tests | 37.5% | 12.5% | 25.0 | 8/8 |
| interest-and-amortization | 37.5% | 25.0% | 12.5 | 8/8 |
| reconciliation | 25.0% | 25.0% | 0.0 | 8/8 |

## Reading the numbers

- In 0 of 26 with-condition sessions the agent never opened the skill (none).
- Lowest per-skill lift: `reconciliation` at 0.0 points (baseline 25.0%).
- Evals lower with the skill by two or more expectations: none; by one: none.

## Per eval

| Skill | Eval | With | Without | Skill opened (with) |
|---|---|---|---|---|
| accounting-sync | 1 | 3/4 | 0/4 | yes |
| accounting-sync | 2 | 2/4 | 0/4 | yes |
| audit-trail | 1 | 3/4 | 0/4 | yes |
| audit-trail | 2 | 4/4 | 3/4 | yes |
| brazil-payment-rails | 1 | 2/4 | 0/4 | yes |
| brazil-payment-rails | 2 | 0/4 | 0/4 | yes |
| double-entry-ledger | 1 | 3/4 | 0/4 | yes |
| double-entry-ledger | 2 | 3/4 | 1/4 | yes |
| fintech-audit | 1 | 4/4 | 3/4 | yes |
| fintech-audit | 2 | 4/4 | 2/4 | yes |
| idempotent-payments | 1 | 1/4 | 0/4 | yes |
| idempotent-payments | 2 | 3/4 | 1/4 | yes |
| interest-and-amortization | 1 | 2/4 | 2/4 | yes |
| interest-and-amortization | 2 | 1/4 | 0/4 | yes |
| money-arithmetic | 1 | 4/4 | 2/4 | yes |
| money-arithmetic | 2 | 4/4 | 2/4 | yes |
| money-tests | 1 | 2/4 | 0/4 | yes |
| money-tests | 2 | 1/4 | 1/4 | yes |
| pii-and-card-data | 1 | 3/4 | 0/4 | yes |
| pii-and-card-data | 2 | 1/4 | 1/4 | yes |
| reconciliation | 1 | 2/4 | 2/4 | yes |
| reconciliation | 2 | 0/4 | 0/4 | yes |
| transaction-classification | 1 | 4/4 | 0/4 | yes |
| transaction-classification | 2 | 0/4 | 0/4 | yes |
| webhook-handling | 1 | 5/5 | 0/5 | yes |
| webhook-handling | 2 | 1/4 | 1/4 | yes |

## Files

- `results.json`: pack, per-skill and per-eval numbers, plus the method fields.
- `skills/<skill>.json`: one record per (eval, condition) with the `codex` subject invocation, final answer, tokens, files written with sha256, and the `claude-sonnet-5-5` grader's verdict and evidence per expectation.
- `raw-20261128T175629Z-9f20de3-heldout.tar.gz`: subject and grader transcripts and produced files.
