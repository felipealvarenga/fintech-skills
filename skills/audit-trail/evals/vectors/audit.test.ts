/**
 * Test vectors for audit-trail (TypeScript). Same cases as test_audit.py.
 *
 * Run against the reference: `npx vitest run skills/audit-trail`
 * Run against your module:   `AUDIT_SOLUTION_TS=/abs/path/to/audit.ts npx vitest run skills/audit-trail`
 *
 * The module must export AuditLog (append, events, verifyChain, query, export), AuditError
 * and mutate(state, objectType, objectId, change, log, audit) as used below.
 */
import { describe, expect, it } from "vitest";

const modulePath = process.env.AUDIT_SOLUTION_TS ?? "./reference.ts";
const m = await import(modulePath);

function tickingClock() {
  let ms = Date.parse("2026-07-01T12:00:00.000Z");
  return () => {
    ms += 1000;
    return new Date(ms).toISOString();
  };
}

function log() {
  return new m.AuditLog({ clock: tickingClock() });
}

describe("audit mutations and validation", () => {
  it("mutation writes one event with required fields", () => {
    const L = log();
    const state: Record<string, Record<string, unknown>> = { cus_1: { transfer_limit: 100_000 } };
    m.mutate(state, "customer", "cus_1", { transfer_limit: 250_000 }, L, {
      action: "limit.change",
      actorType: "support",
      actorId: "emp_9",
      requestId: "req_1",
      reasonCode: "customer_request",
      reasonText: "ticket 4411",
    });
    expect(state.cus_1.transfer_limit).toBe(250_000);
    expect(L.events).toHaveLength(1);
    const e = L.events[0];
    expect(e.before).toEqual({ transfer_limit: 100_000 });
    expect(e.after).toEqual({ transfer_limit: 250_000 });
    expect([e.actorType, e.actorId, e.reasonCode, e.requestId, e.sequence]).toEqual([
      "support", "emp_9", "customer_request", "req_1", 1,
    ]);
    expect(e.occurredAt).toBeTruthy();
    expect(e.recordedAt).toBeTruthy();
  });

  it("human action without reason rolls back the change", () => {
    const L = log();
    const state: Record<string, Record<string, unknown>> = { cus_1: { transfer_limit: 100_000 } };
    expect(() =>
      m.mutate(state, "customer", "cus_1", { transfer_limit: 1 }, L, {
        action: "limit.change",
        actorType: "user",
        actorId: "u1",
        requestId: "req_2",
      }),
    ).toThrow(m.AuditError);
    expect(state.cus_1.transfer_limit).toBe(100_000);
    expect(L.events).toHaveLength(0);
  });

  it("events are append-only and immutable", () => {
    const L = log();
    const e = L.append({
      objectType: "fee",
      objectId: "f1",
      action: "create",
      actorType: "service",
      actorId: "billing",
      requestId: "r",
      after: { bps: 250 },
    });
    expect(Object.isFrozen(e)).toBe(true);
    expect(() => { (e as { after: unknown }).after = { bps: 1 }; }).toThrow();
    expect("update" in L).toBe(false);
    expect("delete" in L).toBe(false);
    expect(Object.isFrozen(L.events)).toBe(true);
  });

  it("unknown actor type and missing request id are refused", () => {
    const L = log();
    expect(() =>
      L.append({ objectType: "x", objectId: "1", action: "a", actorType: "robot", actorId: "r", requestId: "r" }),
    ).toThrow(m.AuditError);
    expect(() =>
      L.append({ objectType: "x", objectId: "1", action: "a", actorType: "system", actorId: "s", requestId: "" }),
    ).toThrow(m.AuditError);
  });
});

describe("sequences, masking, agents, chain and export", () => {
  it("sequence is gapless per object under interleaving", () => {
    const L = log();
    for (let i = 0; i < 6; i++) {
      const objectId = i % 2 === 0 ? "a" : "b";
      L.append({ objectType: "limit", objectId, action: "set", actorType: "system", actorId: "cron", requestId: `r${i}` });
    }
    expect(L.query({ objectId: "a" }).map((e: { sequence: number }) => e.sequence)).toEqual([1, 2, 3]);
    expect(L.query({ objectId: "b" }).map((e: { sequence: number }) => e.sequence)).toEqual([1, 2, 3]);
  });

  it("sensitive fields are masked in before and after", () => {
    const L = log();
    const e = L.append({
      objectType: "customer",
      objectId: "c",
      action: "document.update",
      actorType: "support",
      actorId: "s",
      requestId: "r",
      reasonCode: "kyc",
      before: { cpf: "52998224725", name: "Ana" },
      after: { cpf: "11144477735", name: "Ana" },
    });
    expect(e.before.cpf).toBe("*********25");
    expect(e.after.cpf).toBe("*********35");
    expect(e.before.name).toBe("Ana");
  });

  it("agent actions record both identities and approval is separate", () => {
    const L = log();
    expect(() =>
      L.append({ objectType: "refund", objectId: "rf1", action: "execute", actorType: "agent", actorId: "refund-bot", requestId: "r1" }),
    ).toThrow(m.AuditError);
    const approval = L.append({
      objectType: "refund",
      objectId: "rf1",
      action: "approve",
      actorType: "agent",
      actorId: "refund-bot",
      onBehalfOf: "policy:auto-refund-under-50",
      requestId: "r1",
      after: { amount: 4_900 },
    });
    const execution = L.append({
      objectType: "refund",
      objectId: "rf1",
      action: "execute",
      actorType: "service",
      actorId: "payments",
      requestId: "r1",
      after: { status: "sent" },
    });
    expect(approval.onBehalfOf).toBe("policy:auto-refund-under-50");
    expect(approval.sequence).toBe(1);
    expect(execution.sequence).toBe(2);
    expect(approval.actorId).not.toBe(execution.actorId);
  });

  it("hash chain detects tampering", () => {
    const L = log();
    for (let i = 0; i < 3; i++) {
      L.append({ objectType: "fee", objectId: "f", action: "set", actorType: "system", actorId: "s", requestId: `r${i}`, after: { bps: i } });
    }
    expect(L.verifyChain()).toBe(true);
    L._events[1] = Object.freeze({ ...L.events[1], after: Object.freeze({ bps: 99 }) });
    expect(L.verifyChain()).toBe(false);
  });

  it("queries by object, actor and time and exports with schema version", () => {
    const L = log();
    L.append({ objectType: "fee", objectId: "f1", action: "set", actorType: "user", actorId: "u1", requestId: "r1", reasonCode: "pricing", occurredAt: "2026-07-02T00:00:00.000Z" });
    L.append({ objectType: "fee", objectId: "f2", action: "set", actorType: "user", actorId: "u2", requestId: "r2", reasonCode: "pricing", occurredAt: "2026-08-02T00:00:00.000Z" });
    L.append({ objectType: "limit", objectId: "l1", action: "set", actorType: "user", actorId: "u1", requestId: "r3", reasonCode: "risk", occurredAt: "2026-09-02T00:00:00.000Z" });
    const q3 = L.query({ objectType: "fee", since: "2026-07-01", until: "2026-09-30T23:59:59.999Z" });
    expect(q3.map((e: { objectId: string }) => e.objectId)).toEqual(["f1", "f2"]);
    expect(L.query({ actorId: "u1" }).map((e: { objectId: string }) => e.objectId)).toEqual(["f1", "l1"]);
    const rows = L.export(q3);
    expect(rows[0].schema).toBe("audit-export/1");
    for (const field of ["objectId", "actorId", "before", "after", "reasonCode", "hash", "sequence"]) {
      expect(field in rows[0]).toBe(true);
    }
  });
});
