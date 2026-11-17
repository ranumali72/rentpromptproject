// Unit tests for lib/announcements/visitor.ts — the id and device the analytics are keyed by.
// Run: npm run test:unit   (plain `node --test`; Node strips the TypeScript types itself)
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { DAILY_KEY, PERSISTENT_KEY, deviceClass, visitorIdFor } from "../../lib/announcements/visitor.ts";

function memoryStore() {
  const map = new Map();
  return {
    map,
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

let n = 0;
const newId = () => `generated${String(++n).padStart(12, "0")}`;

describe("visitorIdFor", () => {
  it("with analytics consent: one persistent id, the same on every call", () => {
    const store = memoryStore();
    const first = visitorIdFor(store, true, "2026-10-20", newId);
    assert.equal(first.scope, "persistent");
    assert.deepEqual(visitorIdFor(store, true, "2026-10-25", newId), first);
  });

  it("without consent: the same id all day (every tab and page), a new one the next day", () => {
    const store = memoryStore();
    const morning = visitorIdFor(store, false, "2026-10-20", newId);
    assert.equal(morning.scope, "daily");
    assert.deepEqual(visitorIdFor(store, false, "2026-10-20", newId), morning);
    const tomorrow = visitorIdFor(store, false, "2026-10-21", newId);
    assert.equal(tomorrow.scope, "daily");
    assert.notEqual(tomorrow.id, morning.id);
  });

  it("withdrawing consent deletes the persistent id", () => {
    const store = memoryStore();
    visitorIdFor(store, true, "2026-10-20", newId);
    assert.ok(store.map.has(PERSISTENT_KEY));
    visitorIdFor(store, false, "2026-10-20", newId);
    assert.equal(store.map.has(PERSISTENT_KEY), false);
  });

  it("ignores tampered stored ids", () => {
    const store = memoryStore();
    store.setItem(PERSISTENT_KEY, "<script>");
    assert.notEqual(visitorIdFor(store, true, "2026-10-20", newId).id, "<script>");
    store.setItem(DAILY_KEY, "not json");
    assert.equal(visitorIdFor(store, false, "2026-10-20", newId).scope, "daily");
  });

  it("without storage the id is for this page only and never a person", () => {
    assert.equal(visitorIdFor(null, true, "2026-10-20", newId).scope, "daily");
    const throwing = { getItem() { throw new Error("blocked"); }, setItem() {}, removeItem() {} };
    assert.equal(visitorIdFor(throwing, true, "2026-10-20", newId).scope, "daily");
  });
});

describe("deviceClass", () => {
  it("classifies by user agent", () => {
    assert.equal(deviceClass("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile/15E148", 5), "mobile");
    assert.equal(deviceClass("Mozilla/5.0 (Linux; Android 14; Pixel 7) Mobile Safari/537.36", 5), "mobile");
    assert.equal(deviceClass("Mozilla/5.0 (Linux; Android 13; SM-X700) Safari/537.36", 5), "tablet");
    assert.equal(deviceClass("Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140.0", 0), "desktop");
  });

  it("recognises an iPad that reports itself as a Mac, but not a real Mac", () => {
    const macUa = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Version/17.0 Safari/605.1.15";
    assert.equal(deviceClass(macUa, 5), "tablet");
    assert.equal(deviceClass(macUa, 0), "desktop");
  });
});
