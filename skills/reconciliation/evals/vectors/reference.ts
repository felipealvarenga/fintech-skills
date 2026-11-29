/**
 * TypeScript reference for the reconciliation vectors.
 *
 * Pure and deterministic: tier 1 matches reference, amount and currency; tier 2 matches amount
 * and currency within a date window, earliest first. One-to-one. Never writes anything.
 */

export class Line {
  readonly id: string;
  readonly date: string;
  readonly amount: number;
  readonly currency: string;
  readonly reference: string | null;
  readonly description: string;

  constructor(
    id: string,
    date: string,
    amount: number,
    currency: string,
    reference: string | null = null,
    description = "",
  ) {
    this.id = id;
    this.date = date;
    this.amount = amount;
    this.currency = currency;
    this.reference = reference;
    this.description = description;
    Object.freeze(this);
  }
}

export interface Match {
  readonly oursId: string;
  readonly theirsId: string;
  readonly tier: "reference" | "amount_date";
}

export interface RunResult {
  matches: Match[];
  unmatchedOurs: string[];
  unmatchedTheirs: string[];
}

function daysBetween(a: string, b: string): number {
  const [ay, am, ad] = a.split("-").map(Number);
  const [by, bm, bd] = b.split("-").map(Number);
  return Math.round((Date.UTC(ay, am - 1, ad) - Date.UTC(by, bm - 1, bd)) / 86_400_000);
}

function compareLines(a: Line, b: Line): number {
  if (a.date !== b.date) return a.date < b.date ? -1 : 1;
  if (a.amount !== b.amount) return a.amount - b.amount;
  if (a.currency !== b.currency) return a.currency < b.currency ? -1 : 1;
  const ar = a.reference ?? "";
  const br = b.reference ?? "";
  if (ar !== br) return ar < br ? -1 : 1;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

export function reconcile(ours: readonly Line[], theirs: readonly Line[], dateWindowDays = 2): RunResult {
  const oursSorted = [...ours].sort(compareLines);
  const theirsSorted = [...theirs].sort(compareLines);
  const usedTheirs = new Set<string>();
  const matches: Match[] = [];
  const unmatchedOurs: string[] = [];
  const remainingOurs: Line[] = [];

  // Tier 1: reference + amount + currency
  const byRef = new Map<string, Line[]>();
  for (const t of theirsSorted) {
    if (t.reference) {
      const key = `${t.reference}\0${t.amount}\0${t.currency}`;
      const list = byRef.get(key);
      if (list) list.push(t);
      else byRef.set(key, [t]);
    }
  }

  for (const o of oursSorted) {
    const candidates = o.reference ? byRef.get(`${o.reference}\0${o.amount}\0${o.currency}`) ?? [] : [];
    const candidate = candidates.find((c) => !usedTheirs.has(c.id));
    if (!candidate) {
      remainingOurs.push(o);
      continue;
    }
    usedTheirs.add(candidate.id);
    matches.push(Object.freeze({ oursId: o.id, theirsId: candidate.id, tier: "reference" }));
  }

  // Tier 2: amount + currency within the date window, earliest first
  const byAmount = new Map<string, Line[]>();
  for (const t of theirsSorted) {
    if (!usedTheirs.has(t.id)) {
      const key = `${t.amount}\0${t.currency}`;
      const list = byAmount.get(key);
      if (list) list.push(t);
      else byAmount.set(key, [t]);
    }
  }

  for (const o of remainingOurs) {
    const candidates = byAmount.get(`${o.amount}\0${o.currency}`) ?? [];
    const candidate = candidates.find(
      (c) => !usedTheirs.has(c.id) && Math.abs(daysBetween(c.date, o.date)) <= dateWindowDays,
    );
    if (!candidate) {
      unmatchedOurs.push(o.id);
      continue;
    }
    usedTheirs.add(candidate.id);
    matches.push(Object.freeze({ oursId: o.id, theirsId: candidate.id, tier: "amount_date" }));
  }

  const unmatchedTheirs = theirsSorted.filter((t) => !usedTheirs.has(t.id)).map((t) => t.id);
  matches.sort((a, b) => (a.oursId < b.oursId ? -1 : a.oursId > b.oursId ? 1 : a.theirsId < b.theirsId ? -1 : a.theirsId > b.theirsId ? 1 : 0));
  unmatchedOurs.sort();
  unmatchedTheirs.sort();
  return { matches, unmatchedOurs, unmatchedTheirs };
}
