/**
 * Test vectors for interest-and-amortization (TypeScript). Same cases as test_amortization.py.
 *
 * Run against the reference: `npx vitest run skills/interest-and-amortization`
 * Run against your module:   `AMORT_SOLUTION_TS=/abs/path/to/amortization.ts npx vitest run skills/interest-and-amortization`
 *
 * The module must export priceSchedule, sacSchedule, simpleInterest and effectiveToPeriodic
 * with the signatures used below. Amounts are integers in minor units; rates are decimal strings.
 */
import { describe, expect, it } from "vitest";

const modulePath = process.env.AMORT_SOLUTION_TS ?? "./reference.ts";
const m = await import(modulePath);

/** Bound on the final installment residual using exact BigInt rational math. */
function residualBound(rate: string, n: number): number {
  const match = /^(\d+)(?:\.(\d+))?$/.exec(rate.trim())!;
  const frac = match[2] ?? "";
  const rNum = BigInt(match[1] + frac);
  const rDen = 10n ** BigInt(frac.length);
  if (rNum === 0n) return n + 1;
  // 0.5 * ((1+i)^n - 1) / i + 0.5 * n = (((rDen+rNum)^n - rDen^n) / (rDen^(n-1) * rNum) + n) / 2
  const a = (rDen + rNum) ** BigInt(n);
  const b = rDen ** BigInt(n);
  const growthNum = a - b;
  const growthDen = rDen ** BigInt(n - 1) * rNum;
  const totalNum = growthNum + BigInt(n) * growthDen;
  const totalDen = 2n * growthDen;
  // Round to nearest integer then add 1 (matches Python's .to_integral_value() + 1).
  const q = (totalNum * 2n + totalDen) / (2n * totalDen);
  return Number(q) + 1;
}

describe("Price schedule", () => {
  it("matches known first installment", () => {
    const rows = m.priceSchedule(100_000, "0.01", 12);
    expect(rows[0].installment).toBe(8885);
    expect(rows[0].interest).toBe(1000);
    expect(rows[0].principal).toBe(7885);
  });

  it.each([
    [100_000, "0.01", 12],
    [250_000, "0.0199", 24],
    [1_000_000, "0.035", 60],
    [999, "0.1", 3],
    [100_000, "0", 10],
    [123_456, "0.0123", 7],
  ] as const)("invariants hold for principal=%i rate=%s n=%i", (principal, rate, n) => {
    const rows = m.priceSchedule(principal, rate, n);
    expect(rows).toHaveLength(n);
    expect(rows.reduce((s: number, r: { principal: number }) => s + r.principal, 0)).toBe(principal);
    expect(rows.at(-1).balance).toBe(0);
    for (const r of rows) {
      expect(r.interest).toBeGreaterThanOrEqual(0);
      expect(r.principal).toBeGreaterThanOrEqual(0);
      expect(r.installment).toBe(r.interest + r.principal);
      for (const k of ["installment", "interest", "principal", "balance"] as const) {
        expect(Number.isInteger(r[k])).toBe(true);
      }
    }
    const installments = new Set(rows.slice(0, -1).map((r: { installment: number }) => r.installment));
    expect(installments.size).toBe(1);
    expect(Math.abs(rows.at(-1).installment - rows[0].installment)).toBeLessThanOrEqual(residualBound(rate, n));
  });

  it("handles a single period", () => {
    const rows = m.priceSchedule(50_000, "0.02", 1);
    expect(rows).toEqual([{ period: 1, installment: 51_000, interest: 1000, principal: 50_000, balance: 0 }]);
  });
});

describe("SAC schedule", () => {
  it("matches known values and decreasing installments", () => {
    const rows = m.sacSchedule(100_000, "0.01", 12);
    expect(rows.slice(0, -1).map((r: { principal: number }) => r.principal)).toEqual(Array(11).fill(8333));
    expect(rows.at(-1).principal).toBe(8337);
    expect(rows[0].interest).toBe(1000);
    expect(rows[0].installment).toBe(9333);
    expect(rows.reduce((s: number, r: { principal: number }) => s + r.principal, 0)).toBe(100_000);
    expect(rows.at(-1).balance).toBe(0);
    for (let k = 0; k < 10; k++) {
      expect(rows[k].installment).toBeGreaterThanOrEqual(rows[k + 1].installment);
    }
  });
});

describe("simple interest, rounding and rate conversion", () => {
  it("computes known simple interest across day-count bases", () => {
    expect(m.simpleInterest(100_000, "0.12", 30)).toBe(986);
    expect(m.simpleInterest(100_000, "0.12", 30, 360)).toBe(1000);
    expect(m.simpleInterest(100_000, "0.12", 366)).toBe(12_033);
    expect(m.simpleInterest(100_000, "0.12", 366, 366)).toBe(12_000);
  });

  it("makes the rounding policy visible on half-cent ties", () => {
    expect([
      m.simpleInterest(150, "0.01", 365, 365, "HALF_UP"),
      m.simpleInterest(150, "0.01", 365, 365, "HALF_EVEN"),
    ]).toEqual([2, 2]);
    expect([
      m.simpleInterest(250, "0.01", 365, 365, "HALF_UP"),
      m.simpleInterest(250, "0.01", 365, 365, "HALF_EVEN"),
    ]).toEqual([3, 2]);
  });

  it("converts effective annual rate to periodic rate at 12 decimals", () => {
    expect(m.effectiveToPeriodic("0.12", 12)).toBe("0.009488792935");
    expect(m.effectiveToPeriodic("0", 12)).toBe("0.000000000000");
  });

  it("rejects invalid inputs", () => {
    expect(() => m.priceSchedule(0, "0.01", 12)).toThrow();
    expect(() => m.sacSchedule(1000, "0.01", 0)).toThrow();
  });
});
