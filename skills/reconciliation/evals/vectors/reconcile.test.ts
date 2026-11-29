/**
 * Test vectors for reconciliation (TypeScript). Same cases as test_reconcile.py.
 *
 * Run against the reference: `npx vitest run skills/reconciliation`
 * Run against your module:   `RECON_SOLUTION_TS=/abs/path/to/reconcile.ts npx vitest run skills/reconciliation`
 *
 * The module must export Line(id, date, amount, currency, reference?, description?) and
 * reconcile(ours, theirs, dateWindowDays?) returning { matches, unmatchedOurs, unmatchedTheirs }.
 * Dates are ISO strings.
 */
import { describe, expect, it } from "vitest";

const modulePath = process.env.RECON_SOLUTION_TS ?? "./reference.ts";
const m = await import(modulePath);

const BASE_MS = Date.UTC(2026, 4, 4); // 2026-05-04

function isoOffset(days: number): string {
  return new Date(BASE_MS + days * 86_400_000).toISOString().slice(0, 10);
}

function L(id: string, amount: number, days = 0, ref: string | null = null, ccy = "BRL") {
  return new m.Line(id, isoOffset(days), amount, ccy, ref);
}

function pairs(result: { matches: Array<{ oursId: string; theirsId: string }> }): string[] {
  return result.matches.map((x) => `${x.oursId}:${x.theirsId}`).sort();
}

function seeded(seed: number) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

function shuffle<T>(items: T[], seed: number): T[] {
  const out = [...items];
  const rnd = seeded(seed);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

describe("tiered matching", () => {
  it("reference match beats date match", () => {
    const ours = [L("o1", 1000, 0, "ref-A"), L("o2", 1000, 0, "ref-B")];
    const theirs = [L("t1", 1000, 1, "ref-B"), L("t2", 1000, 0, "ref-A")];
    const r = m.reconcile(ours, theirs);
    expect(pairs(r)).toEqual(["o1:t2", "o2:t1"]);
    expect(r.matches.every((x: { tier: string }) => x.tier === "reference")).toBe(true);
  });

  it("respects date window inside and outside", () => {
    const ours = [L("o1", 500)];
    expect(pairs(m.reconcile(ours, [L("t1", 500, 2)]))).toEqual(["o1:t1"]);
    const r = m.reconcile(ours, [L("t1", 500, 3)]);
    expect(pairs(r)).toEqual([]);
    expect(r.unmatchedOurs).toEqual(["o1"]);
    expect(r.unmatchedTheirs).toEqual(["t1"]);
  });

  it("matches duplicates one to one", () => {
    const ours = [L("o1", 700), L("o2", 700)];
    const theirs = [L("t1", 700), L("t2", 700)];
    const r = m.reconcile(ours, theirs);
    expect(r.matches).toHaveLength(2);
    expect(new Set(r.matches.map((x: { oursId: string }) => x.oursId)).size).toBe(2);
    expect(new Set(r.matches.map((x: { theirsId: string }) => x.theirsId)).size).toBe(2);
    expect(r.unmatchedOurs).toEqual([]);
    expect(r.unmatchedTheirs).toEqual([]);
  });

  it("three ours against two theirs leaves one break", () => {
    const ours = [L("o1", 700), L("o2", 700), L("o3", 700)];
    const theirs = [L("t1", 700), L("t2", 700)];
    const r = m.reconcile(ours, theirs);
    expect(r.matches).toHaveLength(2);
    expect(r.unmatchedOurs).toHaveLength(1);
    expect(r.unmatchedTheirs).toEqual([]);
  });
});

describe("mismatches and determinism", () => {
  it("currency mismatch never matches", () => {
    const r = m.reconcile([L("o1", 1000, 0, "x", "USD")], [L("t1", 1000, 0, "x", "BRL")]);
    expect(pairs(r)).toEqual([]);
  });

  it("amount mismatch never matches", () => {
    const r = m.reconcile([L("o1", 1000, 0, "x")], [L("t1", 1001, 0, "x")]);
    expect(pairs(r)).toEqual([]);
  });

  it("reference tier does not match different amount", () => {
    const r = m.reconcile([L("o1", 1000, 0, "same")], [L("t1", 900, 0, "same")]);
    expect(pairs(r)).toEqual([]);
    expect(r.unmatchedOurs).toEqual(["o1"]);
    expect(r.unmatchedTheirs).toEqual(["t1"]);
  });

  it("is deterministic under shuffle and loses nothing", () => {
    const rnd = seeded(11);
    const amounts = [100, 250, 999, 1234, 5000];
    const ours = [];
    const theirs = [];
    for (let i = 0; i < 150; i++) {
      const amt = amounts[Math.floor(rnd() * amounts.length)];
      const d = Math.floor(rnd() * 11);
      const ref = rnd() < 0.5 ? `r${i}` : null;
      ours.push(L(`o${i}`, amt, d, ref));
      if (rnd() < 0.8) {
        const offset = Math.floor(rnd() * 7) - 3;
        theirs.push(L(`t${i}`, amt, d + offset, rnd() < 0.7 ? ref : null));
      }
    }
    for (let k = 0; k < 5; k++) {
      theirs.push(L(`tx${k}`, 77, 0));
    }

    const base = m.reconcile(ours, theirs);
    for (let seed = 1; seed <= 5; seed++) {
      const again = m.reconcile(shuffle(ours, seed), shuffle(theirs, seed + 100));
      expect(pairs(again)).toEqual(pairs(base));
      expect([...again.unmatchedOurs].sort()).toEqual([...base.unmatchedOurs].sort());
      expect([...again.unmatchedTheirs].sort()).toEqual([...base.unmatchedTheirs].sort());
    }

    const oursIds = [...base.matches.map((x: { oursId: string }) => x.oursId), ...base.unmatchedOurs].sort();
    const theirsIds = [...base.matches.map((x: { theirsId: string }) => x.theirsId), ...base.unmatchedTheirs].sort();
    expect(oursIds).toEqual(ours.map((o) => o.id).sort());
    expect(theirsIds).toEqual(theirs.map((t) => t.id).sort());
  });
});
