/**
 * Test vectors for pii-and-card-data (TypeScript). Same cases as test_pii.py.
 *
 * Run against the reference: `npx vitest run skills/pii-and-card-data`
 * Run against your module:   `PII_SOLUTION_TS=/abs/path/to/pii.ts npx vitest run skills/pii-and-card-data`
 *
 * The module must export redact, luhnValid, luhnCheckDigit, makeTestPan, makeTestCpf, scan,
 * maskPan, maskDocument and schemaLint as used below.
 */
import { describe, expect, it } from "vitest";

const modulePath = process.env.PII_SOLUTION_TS ?? "./reference.ts";
const m = await import(modulePath);

const PAYMENT_EVENT = {
  event: "payment.created",
  payment_id: "pay_123",
  amount_minor: 1999,
  currency: "BRL",
  card: { number: "4242424242424242", cvv: "123", brand: "visa", last4: "4242" },
  customer: { id: "cus_1", email: "ana@example.com", cpf: "529.982.247-25", name: "Ana" },
  decline_code: null,
};

const ALLOW = new Set([
  "event",
  "payment_id",
  "amount_minor",
  "currency",
  "card.brand",
  "card.last4",
  "customer.id",
  "decline_code",
]);

describe("allowlist redaction", () => {
  it("keeps only the allowlist", () => {
    expect(m.redact(PAYMENT_EVENT, ALLOW)).toEqual({
      event: "payment.created",
      payment_id: "pay_123",
      amount_minor: 1999,
      currency: "BRL",
      card: { brand: "visa", last4: "4242" },
      customer: { id: "cus_1" },
      decline_code: null,
    });
  });

  it("redacted log line contains no pan, cpf or email", () => {
    const line = JSON.stringify(m.redact(PAYMENT_EVENT, ALLOW));
    expect(m.scan(line)).toEqual([]);
    const raw = JSON.stringify(PAYMENT_EVENT);
    expect(new Set(m.scan(raw))).toEqual(new Set(["pan", "cpf", "email"]));
  });

  it("drops new fields by default", () => {
    const event = { ...PAYMENT_EVENT, bank_account: "12345-6" };
    expect("bank_account" in m.redact(event, ALLOW)).toBe(false);
  });
});

describe("Luhn, generators and scanner", () => {
  it.each([
    ["4242424242424242", true],
    ["4242 4242 4242 4242", true],
    ["4242424242424241", false],
    ["5555555555554444", true],
    ["378282246310005", true],
    ["1234567890123", false],
    ["4242", false],
  ] as const)("luhnValid(%s) = %s", (number, valid) => {
    expect(m.luhnValid(number)).toBe(valid);
  });

  it("test PAN generator is valid and deterministic", () => {
    const a = m.makeTestPan("4242", 16, 7);
    const b = m.makeTestPan("4242", 16, 7);
    expect(a).toBe(b);
    expect(a).toHaveLength(16);
    expect(a.startsWith("4242")).toBe(true);
    expect(m.luhnValid(a)).toBe(true);
    expect(m.makeTestPan("4242", 16, 8)).not.toBe(a);
    expect(m.luhnCheckDigit("424242424242424")).toBe(2);
  });

  it("test CPF generator is valid and deterministic", () => {
    const cpf = m.makeTestCpf(3);
    expect(cpf).toBe(m.makeTestCpf(3));
    expect(cpf).toHaveLength(11);
    expect(m.scan(`doc ${cpf}`)).toEqual(["cpf"]);
    expect(m.scan("doc 11111111111")).toEqual([]);
  });

  it("scan finds formatted and spaced numbers", () => {
    expect(m.scan("card 4242 4242 4242 4242 declined")).toContain("pan");
    expect(m.scan("card 4242-4242-4242-4242")).toContain("pan");
    expect(m.scan("cpf 52998224725")).toContain("cpf");
    expect(m.scan("order 1234567890123 total 19.99")).toEqual([]);
    expect(m.scan("evt_1 pay_123 1999 BRL visa 4242")).toEqual([]);
  });
});

describe("masking and schema lint", () => {
  it("masks card numbers and documents", () => {
    expect(m.maskPan("4242424242424242")).toBe("************4242");
    expect(m.maskDocument("529.982.247-25")).toBe("*********25");
    expect(() => m.maskPan("1234567890123")).toThrow();
  });

  it.each([
    [["id", "card_number", "cvv", "last4", "brand"], ["card_number", "cvv"]],
    [["pan", "customer_pan", "security_code", "cvc", "track2"], ["pan", "customer_pan", "security_code", "cvc", "track2"]],
    [["id", "amount_minor", "payment_token", "expiry_month"], []],
    [["company", "panel_id", "cvvx"], []],
  ])("schemaLint(%j) -> %j", (columns, flagged) => {
    expect(m.schemaLint(columns)).toEqual(flagged);
  });
});
