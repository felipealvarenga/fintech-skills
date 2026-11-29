/**
 * TypeScript reference for the money-tests vectors.
 *
 * A static checker for the test smells money code suffers from, and the mutation kill-rate
 * arithmetic that money-tests asks for in every pull request.
 */

export interface Finding {
  readonly code: string;
  readonly line: number;
  readonly detail: string;
}

const WALL_CLOCK = /\b(Date\.now|performance\.now)\s*\(|\bnew\s+Date\s*\(\s*\)/;
const SLEEP = /\b(setTimeout|sleep)\s*\(/;
const LIVE_HTTP = /\b(fetch\s*\(|axios\.|stripe\.|https?\.request\s*\()/;
const FAKES = /\b(vi\.mock|vi\.spyOn|jest\.mock|jest\.spyOn|nock|msw|mock|fake\w*|stub)\b/i;
const UNSEEDED_RANDOM = /\bMath\.random\s*\(/;
const APPROX_MONEY = /\b(toBeCloseTo|approx|isClose)\b/;
const MONEY_NAME = /\b(amount|price|total|balance|fee|interest|installment|cents|minor)\b/i;
const WEAK_ASSERTION = /^\s*expect\s*\(\s*[A-Za-z_$][\w$.]*\s*\)\s*\.(toBeDefined|toBeTruthy|not\.toBeNull|not\.toBeUndefined)\s*\(\s*\)\s*;?\s*$/;

/** Strip strings and comments while keeping line breaks so delimiter and block scans stay aligned. */
function scanSyntaxAndTests(source: string): { syntaxError: Finding | null; testBlocks: Array<{ line: number; name: string; body: string }> } {
  const stack: Array<{ ch: string; line: number }> = [];
  const pairs: Record<string, string> = { ")": "(", "}": "{", "]": "[" };
  const chars = [...source];
  const masked: string[] = [];
  let line = 1;
  let i = 0;

  while (i < chars.length) {
    const ch = chars[i];
    const next = chars[i + 1];

    if (ch === "\n") {
      masked.push("\n");
      line += 1;
      i += 1;
      continue;
    }
    if (ch === "/" && next === "/") {
      while (i < chars.length && chars[i] !== "\n") {
        masked.push(" ");
        i += 1;
      }
      continue;
    }
    if (ch === "/" && next === "*") {
      const startLine = line;
      masked.push(" ", " ");
      i += 2;
      let closed = false;
      while (i < chars.length) {
        if (chars[i] === "*" && chars[i + 1] === "/") {
          masked.push(" ", " ");
          i += 2;
          closed = true;
          break;
        }
        if (chars[i] === "\n") {
          masked.push("\n");
          line += 1;
        } else {
          masked.push(" ");
        }
        i += 1;
      }
      if (!closed) {
        return { syntaxError: { code: "syntax-error", line: startLine, detail: "unterminated block comment" }, testBlocks: [] };
      }
      continue;
    }
    if (ch === "'" || ch === '"' || ch === "`") {
      const quote = ch;
      const startLine = line;
      masked.push(quote);
      i += 1;
      let closed = false;
      while (i < chars.length) {
        const c = chars[i];
        if (c === "\\") {
          masked.push(" ", " ");
          if (chars[i + 1] === "\n") line += 1;
          i += 2;
          continue;
        }
        if (c === quote) {
          masked.push(quote);
          i += 1;
          closed = true;
          break;
        }
        if (c === "\n") {
          if (quote !== "`") break;
          masked.push("\n");
          line += 1;
        } else {
          masked.push(" ");
        }
        i += 1;
      }
      if (!closed) {
        return { syntaxError: { code: "syntax-error", line: startLine, detail: "unterminated string literal" }, testBlocks: [] };
      }
      continue;
    }

    masked.push(ch);
    if (ch === "(" || ch === "{" || ch === "[") {
      stack.push({ ch, line });
    } else if (ch in pairs) {
      const top = stack.pop();
      if (!top || top.ch !== pairs[ch]) {
        return { syntaxError: { code: "syntax-error", line, detail: `unexpected '${ch}'` }, testBlocks: [] };
      }
    }
    i += 1;
  }

  if (stack.length > 0) {
    const top = stack[stack.length - 1];
    return { syntaxError: { code: "syntax-error", line: top.line, detail: `unclosed '${top.ch}'` }, testBlocks: [] };
  }

  const clean = masked.join("");
  const testBlocks: Array<{ line: number; name: string; body: string }> = [];
  const callRe = /\b(?:it|test)\s*\(/g;
  let match: RegExpExecArray | null;
  while ((match = callRe.exec(clean)) !== null) {
    const openIdx = match.index + match[0].length - 1;
    let depth = 1;
    let j = openIdx + 1;
    while (j < clean.length && depth > 0) {
      if (clean[j] === "(") depth += 1;
      else if (clean[j] === ")") depth -= 1;
      j += 1;
    }
    const callLine = clean.slice(0, match.index).split("\n").length;
    const rawHeader = source.slice(match.index, Math.min(source.length, match.index + 80));
    const nameMatch = /\b(?:it|test)\s*\(\s*(['"`])([^'"`]+)\1/.exec(rawHeader);
    testBlocks.push({
      line: callLine,
      name: nameMatch ? nameMatch[2] : "test",
      body: clean.slice(openIdx, j),
    });
  }

  return { syntaxError: null, testBlocks };
}

export function lintTests(source: string): Finding[] {
  const findings: Finding[] = [];
  const lines = source.split(/\r?\n/);

  lines.forEach((text, idx) => {
    const number = idx + 1;
    if (WALL_CLOCK.test(text)) findings.push({ code: "wall-clock", line: number, detail: text.trim() });
    if (SLEEP.test(text)) findings.push({ code: "sleep", line: number, detail: text.trim() });
    if (LIVE_HTTP.test(text) && !FAKES.test(text)) findings.push({ code: "live-network", line: number, detail: text.trim() });
    if (UNSEEDED_RANDOM.test(text)) findings.push({ code: "unseeded-random", line: number, detail: text.trim() });
    if (APPROX_MONEY.test(text) && MONEY_NAME.test(text)) findings.push({ code: "approximate-money", line: number, detail: text.trim() });
    if (WEAK_ASSERTION.test(text)) findings.push({ code: "weak-assertion", line: number, detail: text.trim() });
  });

  const { syntaxError, testBlocks } = scanSyntaxAndTests(source);
  if (syntaxError !== null) {
    findings.push(syntaxError);
    return findings.sort((a, b) => a.line - b.line || a.code.localeCompare(b.code));
  }

  for (const block of testBlocks) {
    const hasAssertion = /\b(expect\s*\(|assert\b)/.test(block.body);
    if (!hasAssertion) {
      findings.push({ code: "no-assertion", line: block.line, detail: block.name });
    }
  }

  return findings.sort((a, b) => a.line - b.line || a.code.localeCompare(b.code));
}

/** Mutation score over decided mutants only. Errors and timeouts never count as killed. */
export function killRate(killed: number, survived: number, errors = 0, timeouts = 0): number | null {
  for (const value of [killed, survived, errors, timeouts]) {
    if (!Number.isInteger(value) || value < 0) {
      throw new RangeError("counts are non-negative integers");
    }
  }
  const decided = killed + survived;
  if (decided === 0) return null;
  return Number((killed / decided).toFixed(4));
}

export function meetsGate(rate: number | null, threshold = 0.8): boolean {
  return rate !== null && rate >= threshold;
}
