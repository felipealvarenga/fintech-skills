/**
 * Test vectors for money-tests (TypeScript). Same cases as test_money_tests.py.
 *
 * Run against the reference: `npx vitest run skills/money-tests`
 * Run against your module:   `MONEYTESTS_SOLUTION_TS=/abs/path/to/lint.ts npx vitest run skills/money-tests`
 *
 * The module must export lintTests(source) returning findings with .code and .line,
 * killRate(killed, survived, errors?, timeouts?) and meetsGate(rate, threshold?).
 */
import { describe, expect, it } from "vitest";

const modulePath = process.env.MONEYTESTS_SOLUTION_TS ?? "./reference.ts";
const m = await import(modulePath);

function codes(source: string): Array<[string, number]> {
  return m.lintTests(source).map((f: { code: string; line: number }) => [f.code, f.line]);
}

describe("test smell linter", () => {
  it("reports no findings for a clean money test", () => {
    const src = `
import { expect, it } from "vitest";

it("allocate preserves sum", () => {
  const rng = seeded(42);
  for (let i = 0; i < 200; i++) {
    const amount = Math.floor((rng() - 0.5) * 2e7);
    const parts = allocate(amount, [1, 1, 1]);
    expect(parts.reduce((a, b) => a + b, 0)).toBe(amount);
  }
});

it("rate rounding policy is visible", () => {
  expect(applyRate(1000, "0.0325", "HALF_EVEN")).toBe(32);
});

it("mixed currency throws", () => {
  expect(() => add([1, "USD"], [1, "BRL"])).toThrow(CurrencyMismatch);
});
`;
    expect(codes(src)).toEqual([]);
  });

  it("flags wall clock and sleep", () => {
    const src = `
it("due date", () => {
  const today = Date.now();
  setTimeout(() => {}, 1000);
  expect(schedule(today)[0].due).toBeGreaterThan(today);
});
`;
    const found = codes(src);
    expect(found).toContainEqual(["wall-clock", 3]);
    expect(found).toContainEqual(["sleep", 4]);
  });

  it("flags live network unless faked", () => {
    const live = `
it("charge", () => {
  const resp = stripe.paymentIntents.create({ amount: 100 });
  expect(resp.status).toBe("succeeded");
});
`;
    const faked = `
it("charge", () => {
  vi.spyOn(stripe.paymentIntents, "create").mockResolvedValue(new FakeIntent());
  expect(charge(100).status).toBe("succeeded");
});
`;
    expect(codes(live)).toContainEqual(["live-network", 3]);
    expect(codes(faked).every(([code]) => code !== "live-network")).toBe(true);
  });

  it("flags unseeded random and allows seeded", () => {
    const unseeded = `
it("split", () => {
  const amount = Math.floor(Math.random() * 100);
  expect(allocate(amount, [1, 1]).reduce((a, b) => a + b, 0)).toBe(amount);
});
`;
    const seeded = `
it("split", () => {
  const rng = seeded(1);
  const amount = Math.floor(rng() * 100);
  expect(allocate(amount, [1, 1]).reduce((a, b) => a + b, 0)).toBe(amount);
});
`;
    expect(codes(unseeded)).toContainEqual(["unseeded-random", 3]);
    expect(codes(seeded)).toEqual([]);
  });

  it("flags approximate money and weak assertions", () => {
    const src = `
it("total", () => {
  expect(total).toBeCloseTo(19.99);
});

it("fee", () => {
  const result = computeFee(1000);
  expect(result).toBeDefined();
});
`;
    const found = codes(src);
    expect(found).toContainEqual(["approximate-money", 3]);
    expect(found).toContainEqual(["weak-assertion", 8]);
  });

  it("flags a test without assertions", () => {
    const src = `
it("runs without error", () => {
  computeSchedule(100000, "0.01", 12);
});

it("throws on zero", () => {
  expect(() => computeSchedule(0, "0.01", 12)).toThrow();
});
`;
    const found = codes(src);
    expect(found).toContainEqual(["no-assertion", 2]);
    expect(found.some(([c, line]) => c === "no-assertion" && line === 6)).toBe(false);
  });

  it("reports syntax errors without throwing", () => {
    expect(codes("it('x', () => {\n  const y = 1;\n")[0][0]).toBe("syntax-error");
  });
});

describe("mutation kill rate and gate", () => {
  it.each([
    [34, 66, 0, 0, 0.34],
    [80, 20, 5, 3, 0.8],
    [0, 0, 4, 0, null],
    [1, 0, 0, 0, 1.0],
    [7, 3, 0, 0, 0.7],
  ] as const)("killRate(%i, %i, %i, %i) = %s", (killed, survived, errors, timeouts, expected) => {
    expect(m.killRate(killed, survived, errors, timeouts)).toBe(expected);
  });

  it("refuses negative counts", () => {
    expect(() => m.killRate(-1, 1)).toThrow();
  });

  it("evaluates the mutation gate", () => {
    expect(m.meetsGate(0.8)).toBe(true);
    expect(m.meetsGate(0.79)).toBe(false);
    expect(m.meetsGate(null)).toBe(false);
    expect(m.meetsGate(0.5, 0.5)).toBe(true);
  });
});
