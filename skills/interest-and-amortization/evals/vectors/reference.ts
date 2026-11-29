/**
 * TypeScript reference for the interest-and-amortization vectors.
 *
 * Amounts are integers in minor units. Rates are decimal strings. All intermediate calculations
 * use exact rational BigInt arithmetic (and BigInt Newton nth-root for effective-to-periodic
 * conversion) with no floating point; rounding happens once per posted value with a named policy,
 * and the last installment absorbs the residual.
 */

export type Rounding = "HALF_UP" | "HALF_EVEN";

export interface ScheduleRow {
  period: number;
  installment: number;
  interest: number;
  principal: number;
  balance: number;
}

function parseRational(text: string): { num: bigint; den: bigint } {
  const m = /^([+-])?(\d+)(?:\.(\d+))?$/.exec(text.trim());
  if (!m) throw new RangeError(`invalid decimal: ${text}`);
  const sign = m[1] === "-" ? -1n : 1n;
  const frac = m[3] ?? "";
  return { num: sign * BigInt(m[2] + frac), den: 10n ** BigInt(frac.length) };
}

function divRound(num: bigint, den: bigint, rounding: Rounding): bigint {
  if (den <= 0n) throw new RangeError("denominator must be positive");
  const negative = num < 0n;
  const abs = negative ? -num : num;
  const q = abs / den;
  const r = abs % den;
  const twice = r * 2n;
  let up = false;
  if (twice > den) up = true;
  else if (twice === den) up = rounding === "HALF_UP" ? true : q % 2n === 1n;
  const result = up ? q + 1n : q;
  return negative ? -result : result;
}

function toSafeNumber(value: bigint): number {
  if (value > BigInt(Number.MAX_SAFE_INTEGER) || value < -BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new RangeError("amount exceeds safe integer range");
  }
  return Number(value);
}

/** Integer floor of m^(1/n) for non-negative m and positive integer n. */
function nthRootFloor(m: bigint, n: number): bigint {
  if (n <= 0 || !Number.isInteger(n)) throw new RangeError("periodsPerYear must be positive");
  if (m <= 1n || n === 1) return m;
  const bn = BigInt(n);
  const bn1 = bn - 1n;
  const bits = m.toString(2).length;
  let x = 1n << BigInt(Math.ceil(bits / n));
  while (true) {
    const next = (bn1 * x + m / x ** bn1) / bn;
    if (next >= x) return x;
    x = next;
  }
}

export function priceSchedule(
  principal: number,
  periodicRate: string,
  periods: number,
  rounding: Rounding = "HALF_UP",
): ScheduleRow[] {
  if (!Number.isSafeInteger(principal) || principal <= 0 || !Number.isSafeInteger(periods) || periods <= 0) {
    throw new RangeError("principal and periods must be positive integers");
  }
  const { num: rNum, den: rDen } = parseRational(periodicRate);
  if (rNum < 0n) throw new RangeError("periodicRate must be non-negative");

  let pmt: number;
  if (rNum === 0n) {
    pmt = toSafeNumber(divRound(BigInt(principal), BigInt(periods), rounding));
  } else {
    // P * i / (1 - (1 + i)^(-n)) == P * rNum * (rDen + rNum)^n / (rDen * ((rDen + rNum)^n - rDen^n))
    const a = (rDen + rNum) ** BigInt(periods);
    const b = rDen ** BigInt(periods);
    pmt = toSafeNumber(divRound(BigInt(principal) * rNum * a, rDen * (a - b), rounding));
  }

  const rows: ScheduleRow[] = [];
  let balance = principal;
  for (let k = 1; k <= periods; k++) {
    const interest = toSafeNumber(divRound(BigInt(balance) * rNum, rDen, rounding));
    let principalPart: number;
    let installment: number;
    if (k < periods) {
      principalPart = pmt - interest;
      installment = pmt;
    } else {
      principalPart = balance;
      installment = principalPart + interest;
    }
    balance -= principalPart;
    rows.push({ period: k, installment, interest, principal: principalPart, balance });
  }
  return rows;
}

export function sacSchedule(
  principal: number,
  periodicRate: string,
  periods: number,
  rounding: Rounding = "HALF_UP",
): ScheduleRow[] {
  if (!Number.isSafeInteger(principal) || principal <= 0 || !Number.isSafeInteger(periods) || periods <= 0) {
    throw new RangeError("principal and periods must be positive integers");
  }
  const { num: rNum, den: rDen } = parseRational(periodicRate);
  if (rNum < 0n) throw new RangeError("periodicRate must be non-negative");

  const amort = toSafeNumber(divRound(BigInt(principal), BigInt(periods), rounding));
  const rows: ScheduleRow[] = [];
  let balance = principal;
  for (let k = 1; k <= periods; k++) {
    const interest = toSafeNumber(divRound(BigInt(balance) * rNum, rDen, rounding));
    const principalPart = k < periods ? amort : balance;
    balance -= principalPart;
    rows.push({ period: k, installment: principalPart + interest, interest, principal: principalPart, balance });
  }
  return rows;
}

export function simpleInterest(
  principal: number,
  annualRate: string,
  days: number,
  basis = 365,
  rounding: Rounding = "HALF_UP",
): number {
  if (!Number.isSafeInteger(principal) || !Number.isSafeInteger(days) || !Number.isSafeInteger(basis) || basis <= 0) {
    throw new RangeError("principal, days and positive basis must be integers");
  }
  const { num: rNum, den: rDen } = parseRational(annualRate);
  return toSafeNumber(divRound(BigInt(principal) * rNum * BigInt(days), rDen * BigInt(basis), rounding));
}

/** (1 + r)^(1/n) - 1 formatted at 12 decimal places (HALF_UP). */
export function effectiveToPeriodic(effectiveAnnualRate: string, periodsPerYear = 12): string {
  if (!Number.isSafeInteger(periodsPerYear) || periodsPerYear <= 0) {
    throw new RangeError("periodsPerYear must be a positive integer");
  }
  const { num: rNum, den: rDen } = parseRational(effectiveAnnualRate);
  if (rNum < 0n) throw new RangeError("effectiveAnnualRate must be non-negative");
  if (rNum === 0n) return "0.000000000000";

  const outScale = 12;
  const workScale = 24;
  // floor((1 + r)^(1/n) * 10^workScale) == floor(((rDen + rNum) * 10^(workScale * n) / rDen)^(1/n))
  const scaled = ((rDen + rNum) * 10n ** BigInt(workScale * periodsPerYear)) / rDen;
  const root = nthRootFloor(scaled, periodsPerYear);
  const periodicWork = root - 10n ** BigInt(workScale);
  const rounded = divRound(periodicWork, 10n ** BigInt(workScale - outScale), "HALF_UP");
  const digits = rounded.toString().padStart(outScale + 1, "0");
  return `${digits.slice(0, -outScale)}.${digits.slice(-outScale)}`;
}
