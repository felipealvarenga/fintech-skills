# fintech-skills

Agentes de código erram código de dinheiro: float para valor, chave de idempotência nova a cada
retry, webhook tratado como verdade. Estas 13 skills ensinam Claude Code, Codex, Cursor e qualquer
agente que leia `SKILL.md` a escrever como um engenheiro sênior de pagamentos, com os testes na
mesma mudança.

**Em prompts reservados, o Sonnet 5.5 foi de 29% para 86%** das expectativas avaliadas atendidas com
as skills ([execução](evals/results/20261128T184428Z-9f20de3-heldout/summary.md)). Opus 5.5: de 29% para 83% ([execução](evals/results/20261128T215813Z-9f20de3-heldout/summary.md)). Gemini 4 Neon (High): de 34% para 76% ([execução](evals/results/20261128T184426Z-9f20de3-heldout/summary.md)). GPT-6.2-Astra (Codex): de 20% para 59% ([execução](evals/results/20261128T175629Z-9f20de3-heldout/summary.md)).

```
/plugin marketplace add felipealvarenga/fintech-skills
/plugin install fintech-skills@felipealvarenga
```

Codex, a CLI de skills e cópia manual: [Instalação](#instalação).

```python
# dividir R$ 100,00 em três                        # repetir uma cobrança após timeout
- shares = [round(total * r, 2) for r in ratios]  - key = uuid4()            # chave nova a cada tentativa
+ shares = allocate(10_000, [50, 30, 20])          + key = f"{tenant}:charge:{order_id}"
+ # -> [5000, 3000, 2000], soma sempre preservada  + # mesma chave em todo retry; o processador deduplica
```

A coluna da esquerda perde ou inventa centavos em proporções reais; a da direita preserva a soma
por construção. A chave da esquerda cobra o cliente duas vezes depois de um timeout; com a da
direita o retry é uma duplicata que o processador deduplica, enquanto o processador guardar a
chave. As skills trazem as outras cem regras como essas, cada uma com um teste.

[English](README.md)

## Por que instalar

**Para** quem revisa o código de dinheiro que um agente escreveu, numa fintech ou num SaaS que
movimenta dinheiro. E para o time brasileiro que precisa de Pix, boleto, CPF e CNPJ e NF-e certos
de primeira. Cada skill cobre uma falha (coluna de saldo atualizada no lugar, retry que cobra duas
vezes, conciliação que esconde diferenças atrás de uma tolerância) com regras testáveis, um
checklist de revisão e os testes que a mudança precisa incluir.

O que você ganha nos primeiros dez minutos:

- Um prompt, `Audit this repository's money code with fintech-skills.`, e o agente devolve o que
  corrigir com arquivo, linha, regra, correção e o teste que prova. No fixture com defeitos
  plantados: 12 achados em 8 arquivos, 4 críticos.
- Vetores de teste com implementação de referência para toda skill: Python nas 13 e TypeScript em
  todas as 12 skills de domínio. Aponte para o seu módulo de dinheiro e rode no CI.
- Regras que o agente segue quando escreve, não só quando revisa: testes na mesma mudança, nada de
  float para valores, uma chave de idempotência por operação, webhook verificado antes de confiar.
- Números que você pode conferir. Toda execução é publicada com as transcrições, e os prompts
  reservados nunca foram usados para ajustar as skills.

Não é a ferramenta certa se você quer a API de um fornecedor documentada (use o plugin do
fornecedor, veja Escopo) ou um framework de processo para todo o desenvolvimento; estas skills são
regras de domínio e convivem com esses pacotes.

## Resultados

<!-- generated:headline -->
**Medido.** Os mesmos 91 prompts rodaram no `gpt-6.2-astra`, `claude-sonnet-5-5`, `gemini-4-neon-high` e `claude-opus-5-5` com e sem as skills (skills em
`9f20de3`), e `claude-sonnet-5-5` avaliou cada transcrição contra expectativas escritas antes
da execução. A nota é a fração das expectativas que o avaliador marcou como atendidas; o código do agente é
lido, não executado. `gpt-6.2-astra`: **78% com as skills, 26% sem** (290 contra 97 de 370); `claude-sonnet-5-5`: **96% com as skills, 33% sem** (353 contra 121 de 366); `gemini-4-neon-high`: **91% com as skills, 40% sem** (330 contra 145 de 364); `claude-opus-5-5`: **89% com as skills, 30% sem** (323 contra 112 de 361). Por skill,
método e transcrições brutas: [evals/results/20261128T164110Z-9f20de3](evals/results/20261128T164110Z-9f20de3/summary.md), [evals/results/20261128T193545Z-9f20de3](evals/results/20261128T193545Z-9f20de3/summary.md), [evals/results/20261128T200215Z-9f20de3](evals/results/20261128T200215Z-9f20de3/summary.md), [evals/results/20261128T233526Z-9f20de3](evals/results/20261128T233526Z-9f20de3/summary.md). Esses prompts são prompts de desenvolvimento: as skills foram revisadas
contra as falhas das execuções anteriores neles. No conjunto reservado, prompts em `evals/heldout/` nunca lidos ao editar uma skill: `gpt-6.2-astra`: **59% com, 20% sem** (62 contra 21 de 105, [evals/results/20261128T175629Z-9f20de3-heldout](evals/results/20261128T175629Z-9f20de3-heldout/summary.md)); `gemini-4-neon-high`: **76% com, 34% sem** (80 contra 36 de 105, [evals/results/20261128T184426Z-9f20de3-heldout](evals/results/20261128T184426Z-9f20de3-heldout/summary.md)); `claude-sonnet-5-5`: **86% com, 29% sem** (90 contra 30 de 105, [evals/results/20261128T184428Z-9f20de3-heldout](evals/results/20261128T184428Z-9f20de3-heldout/summary.md)); `claude-opus-5-5`: **83% com, 29% sem** (84 contra 30 de 101, [evals/results/20261128T215813Z-9f20de3-heldout](evals/results/20261128T215813Z-9f20de3-heldout/summary.md)).
<!-- /generated:headline -->

## Instalação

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

skills CLI:

```sh
npx skills add felipealvarenga/fintech-skills
```

Manual: copie `skills/<nome>` para `.claude/skills/` ou `.agents/skills/` do seu projeto.

As skills são arquivos Markdown em `skills/`; leia uma antes de instalar, porque uma skill instalada roda
com as permissões do seu agente. O único código do pacote são os vetores que você escolher rodar. Para
atualizar: `claude plugin update fintech-skills@felipealvarenga`, `codex plugin marketplace upgrade` e a
linha `codex plugin add` de novo, ou `npx skills update`.

O skills.sh mostra um selo do Snyk por skill. Em 2026-11-10 quatro marcavam MEDIUM: `accounting-sync`,
`brazil-payment-rails`, `transaction-classification` e `webhook-handling`. São rótulos de capacidade,
"lê conteúdo de terceiros" e "mexe com sistemas de pagamento", os mesmos que a skill `stripe-pay` da
própria Stripe carrega; nenhum achado aponta arquivo. As outras nove marcam "No issues detected".

As skills carregam no início da sessão, então abra uma sessão nova depois de instalar. Depois
mande `Audite o código de dinheiro deste repositório com fintech-skills.` em um repositório que
você conhece: o agente deve carregar a skill `fintech-audit` primeiro e reportar arquivo, linha,
regra, correção e teste. Se a transcrição não mostrar a leitura de nenhuma skill, abra uma sessão
nova. O lint da auditoria precisa de Python 3.10 ou mais novo.

## Skills

Comece pela auditoria. Ela roda um lint determinístico no seu código de dinheiro, confirma cada
pista lendo o código, aplica os checklists abaixo e reporta achados com arquivo, linha, regra,
correção e teste:

```
Audite o código de dinheiro deste repositório com fintech-skills.
```

[Relatório de exemplo](skills/fintech-audit/evals/sample-report.md) na fixture com defeitos
plantados: 12 achados em 8 arquivos, 4 críticos, cada um com arquivo, linha, regra, correção e
teste. Sonnet 5.5, 7 turnos, USD 0,21.

<!-- generated:skills-table -->
| Skill | Use quando | `gpt-6.2-astra` com / sem | `claude-sonnet-5-5` com / sem | `gemini-4-neon-high` com / sem | `claude-opus-5-5` com / sem | Vetores |
|---|---|---|---|---|---|---|
| [fintech-audit](skills/fintech-audit/SKILL.md)† | Auditar um repositório ou um PR que mexe com dinheiro; o ponto de entrada | 80% / 43% | 92% / 43% | 88% / 27% | 81% / 37% | py |
| [money-arithmetic](skills/money-arithmetic/SKILL.md) | Guardar, somar, ratear, converter, arredondar ou formatar valores | 87% / 30% | 93% / 50% | 93% / 73% | 87% / 40% | py, ts |
| [double-entry-ledger](skills/double-entry-ledger/SKILL.md) | Qualquer tabela que responde "quanto X tem ou deve" | 79% / 21% | 100% / 43% | 96% / 54% | 100% / 46% | py, ts |
| [idempotent-payments](skills/idempotent-payments/SKILL.md) | Criar, capturar, estornar ou pagar; chamar um processador | 93% / 36% | 96% / 21% | 93% / 36% | 96% / 21% | py, ts |
| [webhook-handling](skills/webhook-handling/SKILL.md) | Receber callbacks de processadores, bancos e PSPs | 79% / 10% | 97% / 21% | 86% / 21% | 79% / 17% | py, ts |
| [reconciliation](skills/reconciliation/SKILL.md) | Conciliar ledger, relatório do processador e extrato bancário | 86% / 21% | 100% / 28% | 86% / 28% | 93% / 17% | py, ts |
| [accounting-sync](skills/accounting-sync/SKILL.md) | Integrar com QuickBooks, Xero, NetSuite, Omie, Conta Azul | 61% / 25% | 89% / 14% | 79% / 17% | 78% / 18% | py, ts |
| [transaction-classification](skills/transaction-classification/SKILL.md) | Categorizar transações com regras, ML ou LLM, em especial com lançamento automático | 81% / 22% | 96% / 22% | 85% / 41% | 93% / 26% | py, ts |
| [pii-and-card-data](skills/pii-and-card-data/SKILL.md) | Coletar, logar, exibir ou exportar dados pessoais, bancários ou de cartão | 67% / 37% | 96% / 48% | 93% / 56% | 93% / 33% | py, ts |
| [audit-trail](skills/audit-trail/SKILL.md) | Qualquer mutação de dinheiro, limites, permissões ou dados de cliente; ações de agentes | 74% / 19% | 96% / 26% | 89% / 37% | 93% / 26% | py, ts |
| [interest-and-amortization](skills/interest-and-amortization/SKILL.md) | Juros, parcelas, tabelas Price e SAC, provisões, taxa efetiva | 64% / 18% | 100% / 32% | 93% / 32% | 82% / 39% | py, ts |
| [brazil-payment-rails](skills/brazil-payment-rails/SKILL.md) | Pix, boleto, parcelamento no cartão, CPF e CNPJ, NF-e | 76% / 24% | 100% / 28% | 100% / 45% | 86% / 28% | py, ts |
| [money-tests](skills/money-tests/SKILL.md) | Escrever ou revisar testes para qualquer item acima | 90% / 33% | 97% / 47% | 97% / 50% | 100% / 43% | py, ts |

Uma execução por prompt. Uma célula de cerca de 28 expectativas carrega até cerca de ±15 pontos (intervalo de Wilson a 95%); os números do pacote carregam até cerca de ±4. † fintech-audit foi medida sem o lint que ela roda: o sandbox do eval não tem shell, então a linha e o relatório de exemplo (produzido com shell) não são o mesmo arranjo.
<!-- /generated:skills-table -->

Toda `SKILL.md` tem a mesma forma: quando usar, regras numeradas, como aplicar, o que fazer
quando o pedido contraria uma regra, os testes que a mudança precisa incluir, checklist de
revisão, antipadrões com correção, referências. A tabela acima é gerada do frontmatter das
skills e da última execução.

## Evals

Toda skill tem `evals/evals.json` (prompts que um agente receberia e expectativas que um
avaliador confere na transcrição) e `evals/vectors/` (arquivos pytest e vitest com uma
implementação de referência, executáveis contra o seu código por uma variável de ambiente). Uma
execução avaliada manda os mesmos prompts com e sem a skill, avalia os dois lados e vai para uma
pasta própria em `evals/results/`, com os modelos, o sha do git, todas as transcrições e todos os
arquivos que o agente escreveu. Pastas antigas nunca são editadas. Método e flags:
[evals/README.md](evals/README.md).

<!-- generated:runs -->
| Execução | Skills em | Prompts | Sujeito | Com | Sem | Ganho (pontos) |
|---|---|---|---|---|---|---|
| [20261108T035910Z-c7e767e](evals/results/20261108T035910Z-c7e767e/summary.md) | `c7e767e` | desenvolvimento | `claude-sonnet-5-5` | 62% | 25% | 36.8 |
| [20261108T053526Z-ee4f998](evals/results/20261108T053526Z-ee4f998/summary.md) | `ee4f998` | desenvolvimento | `claude-sonnet-5-5` | 72% | 27% | 45.4 |
| [20261108T143507Z-ae8adc1](evals/results/20261108T143507Z-ae8adc1/summary.md) | `ae8adc1` | desenvolvimento | `claude-sonnet-5-5` | 78% | 26% | 52.4 |
| [20261108T180307Z-fa81209](evals/results/20261108T180307Z-fa81209/summary.md) | `fa81209` | desenvolvimento | `claude-sonnet-5-5` | 81% | 24% | 57.3 |
| [20261108T194552Z-fa81209-heldout](evals/results/20261108T194552Z-fa81209-heldout/summary.md) | `fa81209` | reservado | `claude-sonnet-5-5` | 70% | 24% | 45.7 |
| [20261109T103432Z-fa81209](evals/results/20261109T103432Z-fa81209/summary.md) | `fa81209` | desenvolvimento | `claude-opus-5-5` | 89% | 35% | 53.5 |
| [20261109T110030Z-fa81209-heldout](evals/results/20261109T110030Z-fa81209-heldout/summary.md) | `fa81209` | reservado | `claude-opus-5-5` | 81% | 31% | 49.5 |
| [20261110T031626Z-fa81209-heldout](evals/results/20261110T031626Z-fa81209-heldout/summary.md) | `fa81209` | reservado | `claude-fable-5-2` | 88% | 35% | 52.4 |
| [20261125T151436Z-fa81209](evals/results/20261125T151436Z-fa81209/summary.md) | `fa81209` | desenvolvimento | `gemini-4-neon-high` | 92% | 43% | 49.6 |
| [20261125T210621Z-fa81209-heldout](evals/results/20261125T210621Z-fa81209-heldout/summary.md) | `fa81209` | reservado | `gemini-4-neon-high` | 86% | 36% | 49.5 |
| [20261128T164110Z-9f20de3](evals/results/20261128T164110Z-9f20de3/summary.md) | `9f20de3` | desenvolvimento | `gpt-6.2-astra` | 78% | 26% | 52.2 |
| [20261128T175629Z-9f20de3-heldout](evals/results/20261128T175629Z-9f20de3-heldout/summary.md) | `9f20de3` | reservado | `gpt-6.2-astra` | 59% | 20% | 39.0 |
| [20261128T184426Z-9f20de3-heldout](evals/results/20261128T184426Z-9f20de3-heldout/summary.md) | `9f20de3` | reservado | `gemini-4-neon-high` | 76% | 34% | 41.9 |
| [20261128T184428Z-9f20de3-heldout](evals/results/20261128T184428Z-9f20de3-heldout/summary.md) | `9f20de3` | reservado | `claude-sonnet-5-5` | 86% | 29% | 57.1 |
| [20261128T193545Z-9f20de3](evals/results/20261128T193545Z-9f20de3/summary.md) | `9f20de3` | desenvolvimento | `claude-sonnet-5-5` | 96% | 33% | 63.7 |
| [20261128T200215Z-9f20de3](evals/results/20261128T200215Z-9f20de3/summary.md) | `9f20de3` | desenvolvimento | `gemini-4-neon-high` | 91% | 40% | 50.6 |
| [20261128T215813Z-9f20de3-heldout](evals/results/20261128T215813Z-9f20de3-heldout/summary.md) | `9f20de3` | reservado | `claude-opus-5-5` | 83% | 29% | 54.6 |
| [20261128T233526Z-9f20de3](evals/results/20261128T233526Z-9f20de3/summary.md) | `9f20de3` | desenvolvimento | `claude-opus-5-5` | 89% | 30% | 59.2 |

Em todas as 91 sessões com skill da execução `gpt-6.2-astra` em `9f20de3` o agente abriu a skill. Em todas as 91 sessões com skill da execução `claude-sonnet-5-5` em `9f20de3` o agente abriu a skill. Em todas as 91 sessões com skill da execução `gemini-4-neon-high` em `9f20de3` o agente abriu a skill. Em todas as 91 sessões com skill da execução `claude-opus-5-5` em `9f20de3` o agente abriu a skill.
<!-- /generated:runs -->

## Escopo

São práticas de engenharia, não aconselhamento contábil, fiscal ou jurídico. Onde uma regra
depende da jurisdição (arredondamento legal, códigos de imposto, CET, prazos de retenção), a
skill diz isso e mantém a parte de engenharia. Mecânica de API de fornecedor (endpoints, OAuth,
chamadas de SDK) fica fora do escopo: use o plugin do próprio fornecedor para isso, como o plugin
oficial da Stripe ou os `intuit-developer` e `quickbooks-labs` da Intuit. Estas skills cobrem o
que esses plugins não cobrem: as regras de engenharia para dinheiro.

## Como foi feito

Escrito por Felipe Alvarenga a partir de trabalho em produção com crédito, pagamentos e
integrações contábeis no Brasil e nos EUA, redigido e iterado com Claude Code. Os vetores rodam a
cada push. Os evals avaliados rodam antes de cada release e as falhas de cada execução mudam as
skills para a seguinte; os resumos das execuções registram o que mudou e por quê.

<!-- generated:cut-rule -->
A regra de corte declarada antes da primeira execução: skill que não move os próprios evals em pelo menos
10 pontos é incorporada a outra ou removida. Na execução `gpt-6.2-astra` em `9f20de3` o menor ganho foi de 29.6 pontos (pii-and-card-data) e o maior de 69.0 (webhook-handling); na execução `claude-sonnet-5-5` em `9f20de3` o menor ganho foi de 43.3 pontos (money-arithmetic) e o maior de 75.9 (webhook-handling); na execução `gemini-4-neon-high` em `9f20de3` o menor ganho foi de 20.0 pontos (money-arithmetic) e o maior de 65.5 (webhook-handling); na execução `claude-opus-5-5` em `9f20de3` o menor ganho foi de 42.9 pontos (interest-and-amortization) e o maior de 75.9 (reconciliation).
O ruído de uma célula é de cerca de ±15 pontos, então a regra é aplicada sobre execuções repetidas, não sobre uma.
<!-- /generated:cut-rule -->

## Licença

MIT.
