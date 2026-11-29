/**
 * TypeScript reference for the pii-and-card-data vectors.
 *
 * Allowlist redaction for log events, a scanner that finds card and document numbers in text,
 * Luhn helpers and deterministic synthetic generators, masking, and a schema lint for forbidden
 * column names. Every number here is synthetic.
 */

const FORBIDDEN_COLUMNS = /(^|_)(pan|card_?number|cc_?num(ber)?|cvv2?|cvc|security_code|track\d?)($|_)/i;
const PAN_RE = /(?<!\d)(?:\d[ -]?){13,19}(?!\d)/g;
const CPF_RE = /(?<!\d)\d{3}\.?\d{3}\.?\d{3}-?\d{2}(?!\d)/g;
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;

function seeded(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/** Keep only allowlisted dotted paths. Everything else is dropped, not masked. */
export function redact(event: Record<string, unknown>, allowlist: Set<string>): Record<string, unknown> {
  function walk(node: Record<string, unknown>, prefix: string): Record<string, unknown> {
    const out: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(node)) {
      const path = `${prefix}${key}`;
      if (isPlainObject(value)) {
        const child = walk(value, `${path}.`);
        if (Object.keys(child).length > 0) {
          out[key] = child;
        }
      } else if (allowlist.has(path)) {
        out[key] = value;
      }
    }
    return out;
  }
  return walk(event, "");
}

export function luhnValid(number: string): boolean {
  const digits = [...number.replace(/\D/g, "")].map(Number);
  if (digits.length < 13 || digits.length > 19) return false;
  let total = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = digits[digits.length - 1 - i];
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    total += d;
  }
  return total % 10 === 0;
}

export function luhnCheckDigit(partial: string): number {
  for (let d = 0; d < 10; d++) {
    if (luhnValid(partial + String(d))) return d;
  }
  throw new RangeError("unreachable");
}

export function makeTestPan(prefix = "4242", length = 16, seed = 0): string {
  const rng = seeded(seed);
  let body = prefix;
  for (let i = 0; i < length - prefix.length - 1; i++) {
    body += String(Math.floor(rng() * 10));
  }
  return body + String(luhnCheckDigit(body));
}

function cpfValid(digits: string): boolean {
  if (digits.length !== 11 || new Set(digits).size === 1) return false;
  const nums = [...digits].map(Number);
  for (const n of [9, 10]) {
    let sum = 0;
    for (let i = 0; i < n; i++) sum += nums[i] * (n + 1 - i);
    const r = sum % 11;
    if ((r < 2 ? 0 : 11 - r) !== nums[n]) return false;
  }
  return true;
}

export function makeTestCpf(seed = 0): string {
  const rng = seeded(seed);
  while (true) {
    const base = Array.from({ length: 9 }, () => Math.floor(rng() * 10));
    if (new Set(base).size === 1) continue;
    const nums = [...base];
    for (const n of [9, 10]) {
      let sum = 0;
      for (let i = 0; i < n; i++) sum += nums[i] * (n + 1 - i);
      const r = sum % 11;
      nums.push(r < 2 ? 0 : 11 - r);
    }
    return nums.join("");
  }
}

/** Finding codes for data that must never be in a log: pan, cpf, email. */
export function scan(text: string): string[] {
  const findings: string[] = [];
  for (const match of text.matchAll(PAN_RE)) {
    if (luhnValid(match[0])) {
      findings.push("pan");
      break;
    }
  }
  for (const match of text.matchAll(CPF_RE)) {
    if (cpfValid(match[0].replace(/\D/g, ""))) {
      findings.push("cpf");
      break;
    }
  }
  if (EMAIL_RE.test(text)) {
    findings.push("email");
  }
  return findings;
}

export function maskPan(pan: string): string {
  const d = pan.replace(/\D/g, "");
  if (!luhnValid(d)) throw new RangeError("not a card number");
  return "*".repeat(d.length - 4) + d.slice(-4);
}

export function maskDocument(doc: string, keep = 2): string {
  const d = doc.replace(/\W/g, "");
  if (d.length <= keep) throw new RangeError("too short to mask");
  return "*".repeat(d.length - keep) + d.slice(-keep);
}

export function schemaLint(columns: string[]): string[] {
  return columns.filter((c) => FORBIDDEN_COLUMNS.test(c));
}
