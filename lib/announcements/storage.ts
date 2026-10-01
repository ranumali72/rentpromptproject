import { pruneRecords, type SeenRecord } from "./display";

/**
 * Browser persistence for announcement display rules. Every access is wrapped: storage can
 * throw (Safari private mode, blocked site data, quota) and an announcement system must never
 * take a page down — without storage, announcements simply behave as if never seen.
 *
 *   localStorage   rp_announcements_v1     { [id]: SeenRecord }   survives visits
 *   sessionStorage rp_announcements_visit  { shown: [...], dismissed: [...] } of "id:revision:placement"
 */

const RECORDS_KEY = "rp_announcements_v1";
const VISIT_KEY = "rp_announcements_visit";

type VisitState = { shown: string[]; dismissed: string[] };

type Placement = "bar" | "modal";

// Placement is part of the key: an announcement switched from bar to pop-up (or back) is a new
// presentation, and "already shown this visit" as a bar must not stop the pop-up opening.
const visitKey = (id: string, revision: number, placement: Placement) => `${id}:${revision}:${placement}`;

function readJson<T>(storage: () => Storage, key: string, fallback: T): T {
  try {
    const raw = storage().getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(storage: () => Storage, key: string, value: unknown): void {
  try {
    storage().setItem(key, JSON.stringify(value));
  } catch {
    // Storage unavailable or full — the announcement just shows again next time.
  }
}

const local = () => window.localStorage;
const session = () => window.sessionStorage;

export function readRecords(): Record<string, SeenRecord> {
  return readJson<Record<string, SeenRecord>>(local, RECORDS_KEY, {});
}

export function writeRecord(id: string, record: SeenRecord): void {
  writeJson(local, RECORDS_KEY, { ...readRecords(), [id]: record });
}

export function pruneStoredRecords(liveIds: string[], now: number): void {
  const records = readRecords();
  const pruned = pruneRecords(records, new Set(liveIds), now);
  if (Object.keys(pruned).length !== Object.keys(records).length) writeJson(local, RECORDS_KEY, pruned);
}

function readVisit(): VisitState {
  const v = readJson<Partial<VisitState>>(session, VISIT_KEY, {});
  return {
    shown: Array.isArray(v.shown) ? v.shown : [],
    dismissed: Array.isArray(v.dismissed) ? v.dismissed : [],
  };
}

export function visitFlags(id: string, revision: number, placement: Placement) {
  const v = readVisit();
  const k = visitKey(id, revision, placement);
  return { shownThisVisit: v.shown.includes(k), dismissedThisVisit: v.dismissed.includes(k) };
}

export function markVisit(id: string, revision: number, placement: Placement, what: "shown" | "dismissed"): void {
  const v = readVisit();
  const k = visitKey(id, revision, placement);
  if (v[what].includes(k)) return;
  v[what] = [...v[what], k].slice(-200);
  writeJson(session, VISIT_KEY, v);
}
