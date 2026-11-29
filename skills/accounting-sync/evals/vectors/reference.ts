/**
 * TypeScript reference for the accounting-sync vectors.
 *
 * A fake accounting system with version tokens, request-id idempotency, a closed period and
 * change tracking; a sync that maps accounts explicitly, pushes idempotently, detects conflicts,
 * handles closed periods and persists rotated tokens before using them; and a drift report.
 */
import { createHash } from "node:crypto";

export class Unmapped extends Error {}

export class StaleToken extends Error {
  readonly code = 5010;
}

export class PeriodClosed extends Error {}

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

function hashPayload(payload: Record<string, unknown>): string {
  return createHash("sha256").update(canonicalJson(payload)).digest("hex");
}

function formatMinor(minor: number): string {
  if (!Number.isSafeInteger(minor)) throw new RangeError(`invalid minor amount: ${minor}`);
  const sign = minor < 0 ? "-" : "";
  const abs = Math.abs(minor);
  const whole = Math.floor(abs / 100);
  const frac = String(abs % 100).padStart(2, "0");
  return `${sign}${whole}.${frac}`;
}

export interface InputLine {
  account: string;
  side: "debit" | "credit";
  amountMinor: number;
}

export interface MappedLine {
  account: string;
  side: "debit" | "credit";
  amount: string;
}

export interface EntryPayload {
  date: string;
  lines: MappedLine[];
  memo: string;
  externalRef: string;
  [key: string]: unknown;
}

export interface RemoteObject extends EntryPayload {
  id: string;
  token: number;
}

export class FakeAccounting {
  objects: Record<string, RemoteObject> = {};
  byRequest = new Map<string, string>();
  closedThrough: string | null;
  changes: Array<[number, string]> = [];
  private _tick = 0;

  constructor(closedThrough: string | null = null) {
    this.closedThrough = closedThrough;
  }

  private touch(objId: string): void {
    this._tick += 1;
    this.changes.push([this._tick, objId]);
  }

  create(payload: EntryPayload, requestId: string): RemoteObject {
    const existing = this.byRequest.get(requestId);
    if (existing !== undefined) {
      return { ...this.objects[existing] };
    }
    if (this.closedThrough !== null && payload.date <= this.closedThrough) {
      throw new PeriodClosed(payload.date);
    }
    const objId = `je_${Object.keys(this.objects).length + 1}`;
    this.objects[objId] = { ...payload, id: objId, token: 0 };
    this.byRequest.set(requestId, objId);
    this.touch(objId);
    return { ...this.objects[objId] };
  }

  update(objId: string, token: number, payload: EntryPayload): RemoteObject {
    const current = this.objects[objId];
    if (current.token !== token) {
      throw new StaleToken();
    }
    if (this.closedThrough !== null && payload.date <= this.closedThrough) {
      throw new PeriodClosed(payload.date);
    }
    Object.assign(current, payload);
    current.token += 1;
    this.touch(objId);
    return { ...current };
  }

  get(objId: string): RemoteObject {
    return { ...this.objects[objId] };
  }

  editRemotely(objId: string, changes: Partial<EntryPayload>): void {
    Object.assign(this.objects[objId], changes);
    this.objects[objId].token += 1;
    this.touch(objId);
  }

  changesSince(tick: number): string[] {
    return this.changes.filter(([t]) => t > tick).map(([, id]) => id);
  }

  get tick(): number {
    return this._tick;
  }
}

export type ConflictPolicy = "flag" | "ours_wins" | "theirs_wins";

export interface SyncPair {
  remoteId: string;
  token: number;
  pushedHash: string;
}

export interface ConflictRecord {
  tenant: string;
  day: string;
  remoteId: string;
  ours: EntryPayload;
  theirs: Record<string, unknown>;
  policy: ConflictPolicy;
}

export class Sync {
  remote: FakeAccounting;
  accountMap: Record<string, Record<string, string>>;
  conflictPolicy: ConflictPolicy;
  pairs = new Map<string, SyncPair>();
  conflicts: ConflictRecord[] = [];
  unmapped: Array<{ tenant: string; day: string } & InputLine> = [];
  postedInOpenPeriod: Array<{ tenant: string; day: string; posted: string }> = [];

  constructor(
    remote: FakeAccounting,
    accountMap: Record<string, Record<string, string>>,
    conflictPolicy: ConflictPolicy = "flag",
  ) {
    this.remote = remote;
    this.accountMap = accountMap;
    this.conflictPolicy = conflictPolicy;
  }

  private mapAccount(tenant: string, localAccount: string): string {
    const mapped = this.accountMap[tenant]?.[localAccount];
    if (mapped === undefined) throw new Unmapped(localAccount);
    return mapped;
  }

  buildEntry(tenant: string, day: string, lines: InputLine[]): EntryPayload | null {
    const mapped: MappedLine[] = [];
    for (const line of lines) {
      try {
        mapped.push({
          account: this.mapAccount(tenant, line.account),
          side: line.side,
          amount: formatMinor(line.amountMinor),
        });
      } catch (err) {
        if (err instanceof Unmapped) {
          this.unmapped.push({ tenant, day, ...line });
          return null;
        }
        throw err;
      }
    }
    return {
      date: day,
      lines: mapped,
      memo: `${tenant} daily summary ${day}`,
      externalRef: `${tenant}:${day}`,
    };
  }

  pushSummary(
    tenant: string,
    day: string,
    lines: InputLine[],
    firstOpenDay: string | null = null,
  ): "queued_unmapped" | "created" | "unchanged" | "updated" | "conflict" {
    let payload = this.buildEntry(tenant, day, lines);
    if (payload === null) return "queued_unmapped";

    const key = `${tenant}\0${day}`;
    const requestId = `${tenant}-${day}`;
    const pair = this.pairs.get(key);

    if (pair === undefined) {
      let obj: RemoteObject;
      try {
        obj = this.remote.create(payload, requestId);
      } catch (err) {
        if (!(err instanceof PeriodClosed) || firstOpenDay === null) throw err;
        payload = {
          ...payload,
          date: firstOpenDay,
          memo: `${payload.memo} (original date ${day}, period closed)`,
        };
        obj = this.remote.create(payload, requestId);
        this.postedInOpenPeriod.push({ tenant, day, posted: firstOpenDay });
      }
      this.pairs.set(key, { remoteId: obj.id, token: obj.token, pushedHash: hashPayload(payload) });
      return "created";
    }

    const nextHash = hashPayload(payload);
    if (pair.pushedHash === nextHash) return "unchanged";

    let obj: RemoteObject;
    try {
      obj = this.remote.update(pair.remoteId, pair.token, payload);
    } catch (err) {
      if (!(err instanceof StaleToken)) throw err;
      const current = this.remote.get(pair.remoteId);
      const remotePayload: Record<string, unknown> = {};
      for (const k of Object.keys(payload)) {
        if (k in current) remotePayload[k] = current[k];
      }
      if (hashPayload(remotePayload) === pair.pushedHash) {
        obj = this.remote.update(pair.remoteId, current.token, payload);
      } else {
        this.conflicts.push({
          tenant,
          day,
          remoteId: pair.remoteId,
          ours: payload,
          theirs: remotePayload,
          policy: this.conflictPolicy,
        });
        if (this.conflictPolicy === "ours_wins") {
          obj = this.remote.update(pair.remoteId, current.token, payload);
        } else {
          pair.token = current.token;
          if (this.conflictPolicy === "theirs_wins") {
            pair.pushedHash = hashPayload(remotePayload);
          }
          return "conflict";
        }
      }
    }

    pair.token = obj.token;
    pair.pushedHash = nextHash;
    return "updated";
  }
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  x_refresh_token_expires_at?: string;
}

export class TokenStore {
  refreshToken: string;
  expiresAt: string | null;
  history: string[] = [];

  constructor(refreshToken: string, expiresAt: string | null = null) {
    this.refreshToken = refreshToken;
    this.expiresAt = expiresAt;
  }

  refresh(tokenEndpoint: (refreshToken: string) => TokenResponse): string {
    const response = tokenEndpoint(this.refreshToken);
    this.history.push(this.refreshToken);
    this.refreshToken = response.refresh_token;
    this.expiresAt = response.x_refresh_token_expires_at ?? null;
    return response.access_token;
  }
}

export interface DriftRow {
  account: string;
  ours: number;
  theirs: number;
  diff: number;
}

export function driftReport(
  ours: Record<string, number>,
  theirs: Record<string, number>,
  thresholdMinor = 0,
): DriftRow[] {
  const accounts = [...new Set([...Object.keys(ours), ...Object.keys(theirs)])].sort();
  const rows: DriftRow[] = [];
  for (const account of accounts) {
    const o = ours[account] ?? 0;
    const t = theirs[account] ?? 0;
    const diff = o - t;
    if (Math.abs(diff) > thresholdMinor) {
      rows.push({ account, ours: o, theirs: t, diff });
    }
  }
  return rows;
}
