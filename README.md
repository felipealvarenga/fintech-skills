# fintech-skills

Coding agents get money code wrong: a float for an amount, a new idempotency key on every retry, a
webhook trusted as truth. These 13 skills teach Claude Code, Codex, Cursor and any agent that reads
`SKILL.md` to write it the way a senior payments engineer does, with the tests in the same change.

**On held-out prompts, Sonnet 5.5 went from 29% to 86%** of graded expectations met with the skills
([run](evals/results/20261128T184428Z-9f20de3-heldout/summary.md)). Opus 5.5: 29% to 83% ([run](evals/results/20261128T215813Z-9f20de3-heldout/summary.md)). Gemini 4 Neon (High): 34% to 76% ([run](evals/results/20261128T184426Z-9f20de3-heldout/summary.md)). GPT-6.2-Astra (Codex): 20% to 59% ([run](evals/results/20261128T175629Z-9f20de3-heldout/summary.md)).

```
/plugin marketplace add felipealvarenga/fintech-skills
/plugin install fintech-skills@felipealvarenga
```

Codex, the skills CLI and manual copy: [Install](#install).

```python
# split R$ 100,00 three ways                      # retry a charge after a timeout
- shares = [round(total * r, 2) for r in ratios]  - key = uuid4()            # new key per attempt
+ shares = allocate(10_000, [50, 30, 20])          + key = f"{tenant}:charge:{order_id}"
+ # -> [5000, 3000, 2000], sum always preserved    + # same key on every retry; the processor dedupes
```

The left column loses or invents cents on real ratios; the right column preserves the sum by
construction. The left key charges the customer twice after one timeout; with the right key the
retry is a duplicate the processor dedupes, for as long as the processor keeps the key. The skills
carry the other hundred rules like these, each with a test.

[![ci](https://github.com/felipealvarenga/fintech-skills/actions/workflows/ci.yml/badge.svg)](https://github.com/felipealvarenga/fintech-skills/actions/workflows/ci.yml)
[![license](https://img.shields.io/badge/license-MIT-111111)](LICENSE)

[Português](README.pt-BR.md)

## Why install this

**For** the engineer who reviews the money code a coding agent wrote, at a fintech or a SaaS that
moves money. Also for the Brazilian team that needs Pix, boleto, CPF and CNPJ and NF-e right the
first time. Each skill covers one failure (a balance column updated in place, a retry that charges
twice, a reconciliation that hides breaks behind a tolerance) with testable rules, a review
checklist and the tests the change must include.

What you get in the first ten minutes:

- One prompt, `Audit this repository's money code with fintech-skills.`, and the agent reports what
  to fix with file, line, rule, fix and the test that proves it. On the planted fixture: 12 findings
  in 8 files, 4 critical.
- Test vectors with a reference implementation for every skill: Python for all 13 and TypeScript
  for all 12 domain skills. Point them at your own money module and run them in CI.
- Rules the agent follows when it writes, not only when it reviews: tests in the same change, no
  float for amounts, one idempotency key per operation, a webhook verified before it is trusted.
- Numbers you can check. Every run is published with its transcripts, and the held-out prompts were
  never used to tune the skills.

Not the right tool if you want a vendor's API documented (use the vendor's plugin, see Scope) or a
process framework for all of software development; these skills are domain rules and work beside
such packs.

## Results

<!-- generated:headline -->
**Measured.** The same 91 prompts ran on `gpt-6.2-astra`, `claude-sonnet-5-5`, `gemini-4-neon-high` and `claude-opus-5-5` with and without the skills (skills at
`9f20de3`), and `claude-sonnet-5-5` graded each transcript against expectations written before
the run. The score is the share of expectations the grader marked passed; the agent's code is read, not
executed. `gpt-6.2-astra`: **78% with the skills, 26% without** (290 against 97 of 370); `claude-sonnet-5-5`: **96% with the skills, 33% without** (353 against 121 of 366); `gemini-4-neon-high`: **91% with the skills, 40% without** (330 against 145 of 364); `claude-opus-5-5`: **89% with the skills, 30% without** (323 against 112 of 361). Per skill,
method and raw transcripts: [evals/results/20261128T164110Z-9f20de3](evals/results/20261128T164110Z-9f20de3/summary.md), [evals/results/20261128T193545Z-9f20de3](evals/results/20261128T193545Z-9f20de3/summary.md), [evals/results/20261128T200215Z-9f20de3](evals/results/20261128T200215Z-9f20de3/summary.md), [evals/results/20261128T233526Z-9f20de3](evals/results/20261128T233526Z-9f20de3/summary.md). Those prompts are development prompts: the skills were revised against
earlier runs' failures on them. On the held-out set, prompts in `evals/heldout/` that are never read when editing a skill: `gpt-6.2-astra`: **59% with, 20% without** (62 against 21 of 105, [evals/results/20261128T175629Z-9f20de3-heldout](evals/results/20261128T175629Z-9f20de3-heldout/summary.md)); `gemini-4-neon-high`: **76% with, 34% without** (80 against 36 of 105, [evals/results/20261128T184426Z-9f20de3-heldout](evals/results/20261128T184426Z-9f20de3-heldout/summary.md)); `claude-sonnet-5-5`: **86% with, 29% without** (90 against 30 of 105, [evals/results/20261128T184428Z-9f20de3-heldout](evals/results/20261128T184428Z-9f20de3-heldout/summary.md)); `claude-opus-5-5`: **83% with, 29% without** (84 against 30 of 101, [evals/results/20261128T215813Z-9f20de3-heldout](evals/results/20261128T215813Z-9f20de3-heldout/summary.md)).
<!-- /generated:headline -->

## Install

Claude Code:

```
/plugin marketplace add felipealvarenga/fintech-skills
/plugin install fintech-skills@felipealvarenga
```

Codex:

```sh
codex plugin marketplace add felipealvarenga/fintech-skills
codex plugin add fintech-skills@felipealvarenga
```

skills CLI (any agent that reads a `skills` folder):

```sh
npx skills add felipealvarenga/fintech-skills
```

Manual: copy `skills/<name>` into your project's `.claude/skills/` or `.agents/skills/`.

The skills are Markdown files under `skills/`; read one before you install it, since an installed skill
runs with your agent's permissions. The only code in the pack is the vectors you choose to run. To update:
`claude plugin update fintech-skills@felipealvarenga`, `codex plugin marketplace upgrade` then the
`codex plugin add` line again, or `npx skills update`.

skills.sh shows a Snyk badge per skill. On 2026-11-10 four read MEDIUM: `accounting-sync`,
`brazil-payment-rails`, `transaction-classification` and `webhook-handling`. Those are capability
labels, "reads third-party content" and "touches payment systems", the same labels Stripe's own
`stripe-pay` skill carries; no finding names a file. The other nine read "No issues detected".

Skills load when a session starts, so start a new session after installing. Then send
`Audit this repository's money code with fintech-skills.` on a repo you know: the agent should
load the `fintech-audit` skill first and report file, line, rule, fix and test. If the transcript
shows no skill read, start a new session. The lint the audit runs needs Python 3.10 or newer.

## Skills

Start with the audit. It runs a deterministic lint on your money code, confirms each lead by
reading, applies the checklists below and reports findings with file, line, rule, fix and test:

```
Audit this repository's money code with fintech-skills.
```

[Sample report](skills/fintech-audit/evals/sample-report.md) on the planted fixture: 12 findings
in 8 files, 4 critical, each with file, line, rule, fix and test. Sonnet 5.5, 7 turns, USD 0.21.

<!-- generated:skills-table -->
| Skill | Use when | `gpt-6.2-astra` with / without | `claude-sonnet-5-5` with / without | `gemini-4-neon-high` with / without | `claude-opus-5-5` with / without | Vectors |
|---|---|---|---|---|---|---|
| [fintech-audit](skills/fintech-audit/SKILL.md)† | Auditing a repo or a PR that touches money; the entry point | 80% / 43% | 92% / 43% | 88% / 27% | 81% / 37% | py |
| [money-arithmetic](skills/money-arithmetic/SKILL.md) | Storing, adding, allocating, converting, rounding or formatting amounts | 87% / 30% | 93% / 50% | 93% / 73% | 87% / 40% | py, ts |
| [double-entry-ledger](skills/double-entry-ledger/SKILL.md) | Any table that answers "how much does X hold or owe" | 79% / 21% | 100% / 43% | 96% / 54% | 100% / 46% | py, ts |
| [idempotent-payments](skills/idempotent-payments/SKILL.md) | Creating, capturing, refunding or paying out money; calling a processor | 93% / 36% | 96% / 21% | 93% / 36% | 96% / 21% | py, ts |
| [webhook-handling](skills/webhook-handling/SKILL.md) | Receiving callbacks from processors, banks and PSPs | 79% / 10% | 97% / 21% | 86% / 21% | 79% / 17% | py, ts |
| [reconciliation](skills/reconciliation/SKILL.md) | Comparing ledger, processor and bank records of the same money | 86% / 21% | 100% / 28% | 86% / 28% | 93% / 17% | py, ts |
| [accounting-sync](skills/accounting-sync/SKILL.md) | Pushing to or reading from QuickBooks, Xero, NetSuite, Omie, Conta Azul | 61% / 25% | 89% / 14% | 79% / 17% | 78% / 18% | py, ts |
| [transaction-classification](skills/transaction-classification/SKILL.md) | Categorizing transactions with rules, ML or an LLM, especially auto-posting | 81% / 22% | 96% / 22% | 85% / 41% | 93% / 26% | py, ts |
| [pii-and-card-data](skills/pii-and-card-data/SKILL.md) | Collecting, logging, displaying or exporting personal, bank or card data | 67% / 37% | 96% / 48% | 93% / 56% | 93% / 33% | py, ts |
| [audit-trail](skills/audit-trail/SKILL.md) | Any mutation of money, limits, permissions or customer data; agent actions | 74% / 19% | 96% / 26% | 89% / 37% | 93% / 26% | py, ts |
| [interest-and-amortization](skills/interest-and-amortization/SKILL.md) | Interest, installments, schedules, accruals, effective rates | 64% / 18% | 100% / 32% | 93% / 32% | 82% / 39% | py, ts |
| [brazil-payment-rails](skills/brazil-payment-rails/SKILL.md) | Pix, boleto, card installments, CPF and CNPJ, NF-e in Brazil | 76% / 24% | 100% / 28% | 100% / 45% | 86% / 28% | py, ts |
| [money-tests](skills/money-tests/SKILL.md) | Writing or reviewing tests for any of the above | 90% / 33% | 97% / 47% | 97% / 50% | 100% / 43% | py, ts |

One run per prompt. A cell of about 28 expectations carries up to about ±15 points (95% Wilson interval); the pack-level numbers carry up to about ±4. † fintech-audit was measured without the lint it runs: the eval sandbox has no shell, so its row and the sample report (produced with a shell) are not the same setup.
<!-- /generated:skills-table -->

Each `SKILL.md` has the same shape: when to use, numbered rules, how to apply, what to do when the
request pushes back, the tests the change must include, a review checklist, anti-patterns with
fixes, references. The table above is rendered from the skills' frontmatter and the latest run.

## Evals

Every skill has `evals/evals.json` (prompts an agent would receive, and expectations a grader
checks in the transcript) and `evals/vectors/` (pytest and vitest files with a reference
implementation, runnable against your own code through an environment variable). A graded run
sends the same prompts with and without the skill, grades both, and lands in its own folder under
`evals/results/` with the models, the git sha, every transcript and every file the agent wrote.
Old folders are never edited. Method and flags: [evals/README.md](evals/README.md).

<!-- generated:runs -->
| Run | Skills at | Prompts | Subject | With | Without | Lift (points) |
|---|---|---|---|---|---|---|
| [20261108T035910Z-c7e767e](evals/results/20261108T035910Z-c7e767e/summary.md) | `c7e767e` | development | `claude-sonnet-5-5` | 62% | 25% | 36.8 |
| [20261108T053526Z-ee4f998](evals/results/20261108T053526Z-ee4f998/summary.md) | `ee4f998` | development | `claude-sonnet-5-5` | 72% | 27% | 45.4 |
| [20261108T143507Z-ae8adc1](evals/results/20261108T143507Z-ae8adc1/summary.md) | `ae8adc1` | development | `claude-sonnet-5-5` | 78% | 26% | 52.4 |
| [20261108T180307Z-fa81209](evals/results/20261108T180307Z-fa81209/summary.md) | `fa81209` | development | `claude-sonnet-5-5` | 81% | 24% | 57.3 |
| [20261108T194552Z-fa81209-heldout](evals/results/20261108T194552Z-fa81209-heldout/summary.md) | `fa81209` | held-out | `claude-sonnet-5-5` | 70% | 24% | 45.7 |
| [20261109T103432Z-fa81209](evals/results/20261109T103432Z-fa81209/summary.md) | `fa81209` | development | `claude-opus-5-5` | 89% | 35% | 53.5 |
| [20261109T110030Z-fa81209-heldout](evals/results/20261109T110030Z-fa81209-heldout/summary.md) | `fa81209` | held-out | `claude-opus-5-5` | 81% | 31% | 49.5 |
| [20261110T031626Z-fa81209-heldout](evals/results/20261110T031626Z-fa81209-heldout/summary.md) | `fa81209` | held-out | `claude-fable-5-2` | 88% | 35% | 52.4 |
| [20261125T151436Z-fa81209](evals/results/20261125T151436Z-fa81209/summary.md) | `fa81209` | development | `gemini-4-neon-high` | 92% | 43% | 49.6 |
| [20261125T210621Z-fa81209-heldout](evals/results/20261125T210621Z-fa81209-heldout/summary.md) | `fa81209` | held-out | `gemini-4-neon-high` | 86% | 36% | 49.5 |
| [20261128T164110Z-9f20de3](evals/results/20261128T164110Z-9f20de3/summary.md) | `9f20de3` | development | `gpt-6.2-astra` | 78% | 26% | 52.2 |
| [20261128T175629Z-9f20de3-heldout](evals/results/20261128T175629Z-9f20de3-heldout/summary.md) | `9f20de3` | held-out | `gpt-6.2-astra` | 59% | 20% | 39.0 |
| [20261128T184426Z-9f20de3-heldout](evals/results/20261128T184426Z-9f20de3-heldout/summary.md) | `9f20de3` | held-out | `gemini-4-neon-high` | 76% | 34% | 41.9 |
| [20261128T184428Z-9f20de3-heldout](evals/results/20261128T184428Z-9f20de3-heldout/summary.md) | `9f20de3` | held-out | `claude-sonnet-5-5` | 86% | 29% | 57.1 |
| [20261128T193545Z-9f20de3](evals/results/20261128T193545Z-9f20de3/summary.md) | `9f20de3` | development | `claude-sonnet-5-5` | 96% | 33% | 63.7 |
| [20261128T200215Z-9f20de3](evals/results/20261128T200215Z-9f20de3/summary.md) | `9f20de3` | development | `gemini-4-neon-high` | 91% | 40% | 50.6 |
| [20261128T215813Z-9f20de3-heldout](evals/results/20261128T215813Z-9f20de3-heldout/summary.md) | `9f20de3` | held-out | `claude-opus-5-5` | 83% | 29% | 54.6 |
| [20261128T233526Z-9f20de3](evals/results/20261128T233526Z-9f20de3/summary.md) | `9f20de3` | development | `claude-opus-5-5` | 89% | 30% | 59.2 |

In all 91 with-skill sessions of the `gpt-6.2-astra` run on `9f20de3` the agent opened the skill. In all 91 with-skill sessions of the `claude-sonnet-5-5` run on `9f20de3` the agent opened the skill. In all 91 with-skill sessions of the `gemini-4-neon-high` run on `9f20de3` the agent opened the skill. In all 91 with-skill sessions of the `claude-opus-5-5` run on `9f20de3` the agent opened the skill.
<!-- /generated:runs -->

```sh
python scripts/validate.py   # frontmatter, evals, manifest, generated docs
python -m pytest -q          # vectors against the references, runner tests
npm ci && npm run test:ts    # TypeScript vectors
```

## Scope

These skills are engineering practice. They are not accounting, tax or legal advice; where a
rule depends on a jurisdiction (statutory rounding, tax codes, disclosed rates, retention
periods), the skill says so and keeps the engineering part. Vendor API mechanics (endpoints,
OAuth, SDK calls) are out of scope: use the vendor's own agent plugin for those, such as Stripe's
official plugin or Intuit's `intuit-developer` and `quickbooks-labs`. These skills cover what those
plugins do not: the engineering rules for money.

## How this was built

Written by Felipe Alvarenga from production work on credit, payments and accounting
integrations in Brazil and the US, drafted and iterated with Claude Code. The vectors run on every
push. The graded evals run before each release and each run's failures change the skills for the
next; the run summaries record what changed and why.

<!-- generated:cut-rule -->
The cut rule stated before the first run: a skill that does not move its own evals by at least 10 points
is folded or removed. In the `gpt-6.2-astra` run on `9f20de3` the lowest lift was 29.6 points (pii-and-card-data) and the highest 69.0 (webhook-handling); in the `claude-sonnet-5-5` run on `9f20de3` the lowest lift was 43.3 points (money-arithmetic) and the highest 75.9 (webhook-handling); in the `gemini-4-neon-high` run on `9f20de3` the lowest lift was 20.0 points (money-arithmetic) and the highest 65.5 (webhook-handling); in the `claude-opus-5-5` run on `9f20de3` the lowest lift was 42.9 points (interest-and-amortization) and the highest 75.9 (reconciliation).
One cell's noise is about ±15 points, so the rule is applied over repeated runs, not one.
<!-- /generated:cut-rule -->

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). One skill per folder, testable rules, at least six evals
with one adversarial, vectors with a reference implementation, no vendor docs, no tax rules.

## License

MIT.
