/**
 * TypeScript reference for the audit-trail vectors.
 *
 * An append-only, hash-chained audit log with per-object sequences, required reason codes for
 * human actors, dual identity for agents, masking of sensitive fields and same-transaction
 * semantics for mutations.
 */
import { createHash } from "node:crypto";

export const ACTOR_TYPES = new Set(["user", "support", "service", "agent", "system"]);
const HUMAN = new Set(["user", "support"]);
const DEFAULT_MASKED = new Set(["cpf", "cnpj", "document", "account_number", "email"]);

export class AuditError extends Error {}

function maskValue(value: unknown): string {
  const s = String(value);
  return "*".repeat(Math.max(0, s.length - 2)) + s.slice(-2);
}

function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) {
    return "[" + value.map(canonicalJson).join(",") + "]";
  }
  if (value !== null && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([k, v]) => `${JSON.stringify(k)}:${canonicalJson(v)}`);
    return "{" + entries.join(",") + "}";
  }
  return JSON.stringify(value);
}

function toIso(value: string | Date): string {
  return value instanceof Date ? value.toISOString() : value;
}

export interface AuditEvent {
  readonly eventId: string;
  readonly objectType: string;
  readonly objectId: string;
  readonly sequence: number;
  readonly action: string;
  readonly actorType: string;
  readonly actorId: string;
  readonly onBehalfOf: string | null;
  readonly before: Readonly<Record<string, unknown>> | null;
  readonly after: Readonly<Record<string, unknown>> | null;
  readonly reasonCode: string | null;
  readonly reasonText: string | null;
  readonly requestId: string;
  readonly occurredAt: string;
  readonly recordedAt: string;
  readonly prevHash: string;
  readonly hash: string;
}

export interface AppendParams {
  objectType: string;
  objectId: string;
  action: string;
  actorType: string;
  actorId: string;
  requestId: string;
  before?: Record<string, unknown> | null;
  after?: Record<string, unknown> | null;
  reasonCode?: string | null;
  reasonText?: string | null;
  onBehalfOf?: string | null;
  occurredAt?: string | Date | null;
}

export interface QueryParams {
  objectType?: string;
  objectId?: string;
  actorId?: string;
  since?: string;
  until?: string;
}

function eventBody(e: Omit<AuditEvent, "eventId" | "hash">): Record<string, unknown> {
  return {
    objectType: e.objectType,
    objectId: e.objectId,
    sequence: e.sequence,
    action: e.action,
    actorType: e.actorType,
    actorId: e.actorId,
    onBehalfOf: e.onBehalfOf,
    before: e.before,
    after: e.after,
    reasonCode: e.reasonCode,
    reasonText: e.reasonText,
    requestId: e.requestId,
    occurredAt: e.occurredAt,
    recordedAt: e.recordedAt,
    prevHash: e.prevHash,
  };
}

function hashBody(body: Record<string, unknown>): string {
  return createHash("sha256").update(canonicalJson(body)).digest("hex");
}

export class AuditLog {
  readonly clock: () => string | Date;
  readonly maskedFields: Set<string>;
  _events: AuditEvent[] = [];
  private _seq = new Map<string, number>();

  constructor(options?: { clock?: () => string | Date; maskedFields?: Iterable<string> }) {
    this.clock = options?.clock ?? (() => "2026-01-01T00:00:00.000Z");
    this.maskedFields = options?.maskedFields ? new Set(options.maskedFields) : new Set(DEFAULT_MASKED);
  }

  get events(): readonly AuditEvent[] {
    return Object.freeze([...this._events]);
  }

  private maskRecord(values: Record<string, unknown> | null | undefined): Readonly<Record<string, unknown>> | null {
    if (values == null) return null;
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(values)) {
      out[k] = this.maskedFields.has(k) ? maskValue(v) : v;
    }
    return Object.freeze(out);
  }

  append(params: AppendParams): AuditEvent {
    const {
      objectType,
      objectId,
      action,
      actorType,
      actorId,
      requestId,
      before = null,
      after = null,
      reasonCode = null,
      reasonText = null,
      onBehalfOf = null,
      occurredAt = null,
    } = params;

    if (!ACTOR_TYPES.has(actorType)) {
      throw new AuditError(`unknown actor type ${JSON.stringify(actorType)}`);
    }
    if (HUMAN.has(actorType) && !reasonCode) {
      throw new AuditError("human actions need a reason code");
    }
    if (actorType === "agent" && !onBehalfOf) {
      throw new AuditError("agent actions name who they act for");
    }
    if (!requestId) {
      throw new AuditError("request id is required");
    }

    const key = `${objectType}\0${objectId}`;
    const sequence = (this._seq.get(key) ?? 0) + 1;
    const prevHash = this._events.length > 0 ? this._events[this._events.length - 1].hash : "0".repeat(64);
    const now = toIso(this.clock());
    const body = eventBody({
      objectType,
      objectId,
      sequence,
      action,
      actorType,
      actorId,
      onBehalfOf,
      before: this.maskRecord(before),
      after: this.maskRecord(after),
      reasonCode,
      reasonText,
      requestId,
      occurredAt: occurredAt !== null ? toIso(occurredAt) : now,
      recordedAt: now,
      prevHash,
    });
    const hash = hashBody(body);
    const event = Object.freeze({
      eventId: `evt_${this._events.length + 1}`,
      hash,
      ...(body as Omit<AuditEvent, "eventId" | "hash">),
    }) as AuditEvent;
    this._events.push(event);
    this._seq.set(key, sequence);
    return event;
  }

  verifyChain(): boolean {
    let prev = "0".repeat(64);
    for (const e of this._events) {
      if (e.prevHash !== prev || hashBody(eventBody(e)) !== e.hash) {
        return false;
      }
      prev = e.hash;
    }
    return true;
  }

  query(filters: QueryParams = {}): AuditEvent[] {
    const out: AuditEvent[] = [];
    for (const e of this._events) {
      if (filters.objectType && e.objectType !== filters.objectType) continue;
      if (filters.objectId && e.objectId !== filters.objectId) continue;
      if (filters.actorId && e.actorId !== filters.actorId) continue;
      if (filters.since && e.occurredAt < filters.since) continue;
      if (filters.until && e.occurredAt > filters.until) continue;
      out.push(e);
    }
    return out;
  }

  export(events: readonly AuditEvent[]): Array<{ schema: string } & AuditEvent> {
    return events.map((e) => ({ schema: "audit-export/1", ...e }));
  }
}

export function mutate(
  state: Record<string, Record<string, unknown>>,
  objectType: string,
  objectId: string,
  change: Record<string, unknown>,
  log: AuditLog,
  audit: Omit<AppendParams, "objectType" | "objectId" | "before" | "after">,
): Record<string, unknown> {
  const before = { ...(state[objectId] ?? {}) };
  const after = { ...before, ...change };
  log.append({ objectType, objectId, before, after, ...audit });
  state[objectId] = after;
  return after;
}
