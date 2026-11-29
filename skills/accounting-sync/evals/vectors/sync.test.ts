/**
 * Test vectors for accounting-sync (TypeScript). Same cases as test_sync.py.
 *
 * Run against the reference: `npx vitest run skills/accounting-sync`
 * Run against your module:   `SYNC_SOLUTION_TS=/abs/path/to/sync.ts npx vitest run skills/accounting-sync`
 *
 * The module must export FakeAccounting, Sync, TokenStore, StaleToken, PeriodClosed and
 * driftReport as used below. Dates are ISO strings.
 */
import { describe, expect, it } from "vitest";

const modulePath = process.env.SYNC_SOLUTION_TS ?? "./reference.ts";
const m = await import(modulePath);

const MAP = { acme: { sales: "4010", fees: "5010", receivable: "1020" } };
const DAY = "2026-06-03";
const LINES = [
  { account: "receivable", side: "debit", amountMinor: 9710 },
  { account: "fees", side: "debit", amountMinor: 290 },
  { account: "sales", side: "credit", amountMinor: 10000 },
];

describe("idempotent push and mapping", () => {
  it("push is idempotent and updates on change", () => {
    const remote = new m.FakeAccounting();
    const sync = new m.Sync(remote, MAP);
    expect(sync.pushSummary("acme", DAY, LINES)).toBe("created");
    expect(sync.pushSummary("acme", DAY, LINES)).toBe("unchanged");
    expect(Object.keys(remote.objects)).toHaveLength(1);
    const changed = [...LINES.slice(0, 2), { account: "sales", side: "credit", amountMinor: 10001 }];
    expect(sync.pushSummary("acme", DAY, changed)).toBe("updated");
    expect(Object.keys(remote.objects)).toHaveLength(1);
    expect(remote.objects.je_1.token).toBe(1);
  });

  it("request id dedupes a create whose response was lost", () => {
    const remote = new m.FakeAccounting();
    const sync = new m.Sync(remote, MAP);
    sync.pushSummary("acme", DAY, LINES);
    sync.pairs.clear();
    expect(sync.pushSummary("acme", DAY, LINES)).toBe("created");
    expect(Object.keys(remote.objects)).toHaveLength(1);
  });

  it("unmapped account is queued, not guessed", () => {
    const remote = new m.FakeAccounting();
    const sync = new m.Sync(remote, MAP);
    const lines = [...LINES, { account: "mystery", side: "debit", amountMinor: 1 }];
    expect(sync.pushSummary("acme", DAY, lines)).toBe("queued_unmapped");
    expect(Object.keys(remote.objects)).toHaveLength(0);
    expect(sync.unmapped[0].account).toBe("mystery");
  });

  it("amounts convert to major units at the edge", () => {
    const remote = new m.FakeAccounting();
    const sync = new m.Sync(remote, MAP);
    sync.pushSummary("acme", DAY, LINES);
    const lines = remote.objects.je_1.lines;
    expect(lines.map((l: { amount: string }) => l.amount)).toEqual(["97.10", "2.90", "100.00"]);
    expect(lines.map((l: { account: string }) => l.account)).toEqual(["1020", "5010", "4010"]);
  });
});

describe("conflicts and closed periods", () => {
  it("stale token with unchanged remote is retried", () => {
    const remote = new m.FakeAccounting();
    const sync = new m.Sync(remote, MAP);
    sync.pushSummary("acme", DAY, LINES);
    remote.objects.je_1.token += 1;
    const changed = [...LINES.slice(0, 2), { account: "sales", side: "credit", amountMinor: 10001 }];
    expect(sync.pushSummary("acme", DAY, changed)).toBe("updated");
    expect(sync.conflicts).toEqual([]);
  });

  it.each([
    ["flag", "conflict", "accountant note"],
    ["theirs_wins", "conflict", "accountant note"],
    ["ours_wins", "updated", "acme daily summary 2026-06-03"],
  ] as const)("remote edit is never overwritten silently (%s)", (policy, expectedStatus, remoteMemoAfter) => {
    const remote = new m.FakeAccounting();
    const sync = new m.Sync(remote, MAP, policy);
    sync.pushSummary("acme", DAY, LINES);
    remote.editRemotely("je_1", { memo: "accountant note" });
    const changed = [...LINES.slice(0, 2), { account: "sales", side: "credit", amountMinor: 10001 }];
    expect(sync.pushSummary("acme", DAY, changed)).toBe(expectedStatus);
    expect(sync.conflicts).toHaveLength(1);
    expect(sync.conflicts[0].policy).toBe(policy);
    expect(remote.objects.je_1.memo).toBe(remoteMemoAfter);
  });

  it("closed period posts in the open period with the original date in the memo", () => {
    const remote = new m.FakeAccounting("2026-06-30");
    const sync = new m.Sync(remote, MAP);
    expect(() => sync.pushSummary("acme", DAY, LINES)).toThrow(m.PeriodClosed);
    const status = sync.pushSummary("acme", DAY, LINES, "2026-07-01");
    expect(status).toBe("created");
    const obj = remote.objects.je_1;
    expect(obj.date).toBe("2026-07-01");
    expect(obj.memo).toContain("original date 2026-06-03");
    expect(sync.postedInOpenPeriod).toEqual([{ tenant: "acme", day: DAY, posted: "2026-07-01" }]);
  });
});

describe("tokens and drift", () => {
  it("rotated refresh token is persisted before the next call", () => {
    const store = new m.TokenStore("rt_1");
    const endpoint = (refreshToken: string) => {
      expect(refreshToken).toBe("rt_1");
      return {
        access_token: "at_2",
        refresh_token: "rt_2",
        x_refresh_token_expires_at: "2027-01-01T00:00:00Z",
      };
    };
    const access = store.refresh(endpoint);
    expect(access).toBe("at_2");
    expect(store.refreshToken).toBe("rt_2");
    expect(store.expiresAt).toBe("2027-01-01T00:00:00Z");
    expect(store.history).toEqual(["rt_1"]);

    const failingApi = () => {
      throw new Error("503");
    };
    expect(() => failingApi()).toThrow("503");
    expect(store.refreshToken).toBe("rt_2");
  });

  it("drift report flags one cent", () => {
    const ours = { "4010": -1_000_000, "5010": 29_000, "1020": 971_000 };
    const theirs = { "4010": -1_000_000, "5010": 29_001, "1020": 971_000, "9999": 5 };
    const rows = m.driftReport(ours, theirs);
    expect(rows).toEqual([
      { account: "5010", ours: 29_000, theirs: 29_001, diff: -1 },
      { account: "9999", ours: 0, theirs: 5, diff: -5 },
    ]);
    expect(m.driftReport(ours, theirs, 10)).toEqual([]);
  });
});
