/**
 * TypeScript reference for the transaction-classification vectors.
 *
 * The deterministic layers around a classifier: merchant normalization, transfer pairing,
 * structured-output validation against the chart, and the auto-post gate.
 */

export function normalizeMerchant(description: string): string {
  const s = description.toUpperCase().replace(/\*/g, " ");
  const tokens: string[] = [];
  for (const tok of s.trim().split(/\s+/)) {
    if (!tok) continue;
    if (tok.includes(".") && /[A-Z]/.test(tok)) continue; // domain such as HELP.UBER.COM
    if (tok.startsWith("#")) continue;
    if (/\d/.test(tok)) continue; // store numbers, card suffixes, reference codes
    const cleaned = tok.replace(/^[.,;:-]+|[.,;:-]+$/g, "");
    if (cleaned) tokens.push(cleaned);
  }
  return tokens.join(" ");
}

export class Line {
  readonly id: string;
  readonly account: string;
  readonly date: string;
  readonly amount: number; // signed minor units: negative is money out
  readonly description: string;

  constructor(id: string, account: string, date: string, amount: number, description = "") {
    this.id = id;
    this.account = account;
    this.date = date;
    this.amount = amount;
    this.description = description;
    Object.freeze(this);
  }
}

function daysBetween(a: string, b: string): number {
  const [ay, am, ad] = a.split("-").map(Number);
  const [by, bm, bd] = b.split("-").map(Number);
  return Math.round((Date.UTC(ay, am - 1, ad) - Date.UTC(by, bm - 1, bd)) / 86_400_000);
}

export function pairTransfers(lines: readonly Line[], windowDays = 3): [Array<[string, string]>, Line[]] {
  const ordered = [...lines].sort((a, b) =>
    a.date !== b.date ? (a.date < b.date ? -1 : 1) : a.id < b.id ? -1 : a.id > b.id ? 1 : 0,
  );
  const used = new Set<string>();
  const pairs: Array<[string, string]> = [];

  for (const out of ordered) {
    if (out.amount >= 0 || used.has(out.id)) continue;
    for (const inc of ordered) {
      if (used.has(inc.id) || inc.amount !== -out.amount || inc.account === out.account) continue;
      if (Math.abs(daysBetween(inc.date, out.date)) <= windowDays) {
        used.add(out.id);
        used.add(inc.id);
        pairs.push([out.id, inc.id]);
        break;
      }
    }
  }

  const remaining = ordered.filter((l) => !used.has(l.id));
  return [pairs, remaining];
}

export class InvalidOutput extends Error {}

export interface ClassifiedOutput {
  category_id: string;
  confidence: number;
  rationale: string;
}

export function validateOutput(obj: unknown, chart: Set<string>): ClassifiedOutput {
  if (obj === null || typeof obj !== "object" || Array.isArray(obj)) {
    throw new InvalidOutput("not an object");
  }
  const rec = obj as Record<string, unknown>;
  const cat = rec.category_id;
  const conf = rec.confidence;
  const rationale = rec.rationale;

  if (typeof cat !== "string" || !chart.has(cat)) {
    throw new InvalidOutput(`category ${JSON.stringify(cat)} is not in the chart`);
  }
  if (typeof conf !== "number" || !Number.isFinite(conf) || conf < 0 || conf > 1) {
    throw new InvalidOutput("confidence must be a number in [0, 1]");
  }
  if (typeof rationale !== "string" || !rationale.trim()) {
    throw new InvalidOutput("rationale is required");
  }
  return { category_id: cat, confidence: conf, rationale: rationale.trim() };
}

export class GatePolicy {
  readonly defaultThreshold: number;
  readonly thresholds: Record<string, number>;
  readonly neverAuto: Set<string>;
  readonly maxAutoAmount: number;

  constructor(options?: {
    defaultThreshold?: number;
    thresholds?: Record<string, number>;
    neverAuto?: Iterable<string>;
    maxAutoAmount?: number;
  }) {
    this.defaultThreshold = options?.defaultThreshold ?? 0.9;
    this.thresholds = { ...(options?.thresholds ?? {}) };
    this.neverAuto = new Set(options?.neverAuto ?? []);
    this.maxAutoAmount = options?.maxAutoAmount ?? 250_000;
  }

  threshold(categoryId: string): number {
    return this.thresholds[categoryId] ?? this.defaultThreshold;
  }
}

export function decide(
  output: ClassifiedOutput | null,
  amountAbs: number,
  policy: GatePolicy,
  options?: { isSplit?: boolean; isTransfer?: boolean },
): ["auto" | "review", string] {
  if (output === null) return ["review", "uncategorized"];
  const cat = output.category_id;
  if (options?.isSplit || options?.isTransfer || policy.neverAuto.has(cat)) {
    return ["review", cat];
  }
  if (amountAbs > policy.maxAutoAmount) {
    return ["review", cat];
  }
  if (output.confidence >= policy.threshold(cat)) {
    return ["auto", cat];
  }
  return ["review", cat];
}

export function classifyWithLayers(
  description: string,
  rules: Record<string, string>,
  approved: Record<string, string>,
  modelOutput: unknown,
  chart: Set<string>,
): ["rule" | "approved_repeat" | "model", ClassifiedOutput | null] {
  const key = normalizeMerchant(description);
  if (Object.prototype.hasOwnProperty.call(rules, key)) {
    return ["rule", { category_id: rules[key], confidence: 1.0, rationale: "user rule" }];
  }
  if (Object.prototype.hasOwnProperty.call(approved, key)) {
    return ["approved_repeat", { category_id: approved[key], confidence: 1.0, rationale: "approved before" }];
  }
  if (modelOutput == null) return ["model", null];
  try {
    return ["model", validateOutput(modelOutput, chart)];
  } catch (err) {
    if (err instanceof InvalidOutput) return ["model", null];
    throw err;
  }
}
