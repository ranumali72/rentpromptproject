// Unit tests for the first-party activity tracker: path normalization, session rotation/cookie, session_start entry,
// queue bounds, consent gating, batching, dedupe, retry and the wire payload (contract: POST /api/activity/track).
// Run: pnpm test:unit
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { normalizePath } from "../lib/activity/normalize.ts";
import {
  SESSION_IDLE_MS, TRAFFIC_SOURCES, buildSessionCookie, campaignKey, classifyReferrer, deriveSessionStart, parseStoredSession, rotateSession, trafficSourceOf,
} from "../lib/activity/session.ts";
import {
  DEDUPE_WINDOW_MS, FLUSH_INTERVAL_MS, MAX_BATCH_EVENTS, MAX_QUEUE, buildBatch, buildRevokeBatch, createDeduper,
  createPageTimer, createTracker, enqueueBounded, takeBatch,
} from "../lib/activity/tracker.ts";
import { sanitizeClientMeta, isClientActivityType } from "../lib/activity/catalog.client.ts";

describe("normalizePath", () => {
  it("maps concrete paths to route templates and drops query/hash", () => {
    assert.deepEqual(normalizePath("/product/my-cool-pack?utm_source=x&email=a@b.com#top"), { path: "/product/my-cool-pack", route: "/product/[slug]" });
    assert.deepEqual(normalizePath("/"), { path: "/", route: "/" });
    assert.deepEqual(normalizePath("/pricing/"), { path: "/pricing", route: "/pricing" });
    assert.deepEqual(normalizePath("/ai-apps/story-writer"), { path: "/ai-apps/story-writer", route: "/ai-apps/[slug]" });
    assert.deepEqual(normalizePath("/users/alice"), { path: "/users/alice", route: "/users/[slug]" });
  });
  it("prefers static routes over dynamic siblings", () => {
    assert.equal(normalizePath("/bounties/create").route, "/bounties/create");
    assert.equal(normalizePath("/bounties/some-bounty").route, "/bounties/[slug]");
  });
  it("supports the optional catch-all and caps its depth", () => {
    assert.deepEqual(normalizePath("/generate/models"), { path: "/generate/models", route: "/generate/models/[[...filter]]" });
    assert.equal(normalizePath("/generate/models/image/openai/a/b/c").path, "/generate/models/image/openai/a");
  });
  it("excludes auth, token, admin and api paths", () => {
    for (const p of [
      "/api/users/me", "/admin", "/admin/collections/users", "/reset-password?token=abc", "/verify-email?token=abc", "/verify", "/auth/callback",
      "/oauth-complete?data=secret", "/oauth/google", "/dashboard/analytics/admin", "/dashboard/analytics/admin/view/abc",
      "/API/x", "/Reset-Password",
    ]) assert.equal(normalizePath(p), null, p);
  });
  it("only emits known templates", () => {
    for (const p of ["/totally-unknown", "/product", "/product/a/b", "", "product/x", "//evil.com", null, undefined]) assert.equal(normalizePath(p), null, String(p));
  });
  it("masks tokens, unsafe segments and private link ids", () => {
    assert.equal(normalizePath("/product/65f1c2a9b8d4e3a1c0ffee12ab34").path, "/product/_"); // opaque id
    assert.equal(normalizePath("/product/caf%C3%A9").path, "/product/_"); // not representable in the beacon path charset
    assert.equal(normalizePath("/blog/how-to-write-prompts-that-actually-work-in-2026").path, "/blog/how-to-write-prompts-that-actually-work-in-2026"); // long slug survives
    assert.equal(normalizePath("/generate/shared/abc123").path, "/generate/shared/_");
    assert.equal(normalizePath("/dashboard/analytics/view/abc123").route, "/dashboard/analytics/view/[viewId]");
    assert.equal(normalizePath("/dashboard/analytics/view/abc123").path, "/dashboard/analytics/view/_");
  });
  it("produces beacon-safe output (path charset, route <= 120)", () => {
    const out = normalizePath("/generate/models/a$b/x.y");
    assert.match(out.path, /^\/[A-Za-z0-9\-_./~]{0,200}$/);
    assert.ok(out.path.length <= 200 && out.route.length <= 120);
    assert.equal(sanitizeClientMeta("explore.page_view", { route: out.route }).route, out.route);
  });
});

describe("session", () => {
  const id = "s_11111111-1111-4111-8111-111111111111";
  it("continues within 30 minutes and slides last", () => {
    const r = rotateSession({ id, last: 1000 }, 1000 + SESSION_IDLE_MS - 1, () => "x");
    assert.deepEqual(r, { session: { id, last: 1000 + SESSION_IDLE_MS - 1 }, isNew: false });
  });
  it("rotates after 30 minutes idle, when missing, or when the clock went backwards", () => {
    assert.equal(rotateSession({ id, last: 0 }, SESSION_IDLE_MS, () => "new").isNew, true);
    assert.equal(rotateSession(null, 5, () => "new").session.id, "new");
    assert.equal(rotateSession({ id, last: 100 }, 50, () => "new").isNew, true);
  });
  it("rejects corrupt stored sessions", () => {
    assert.deepEqual(parseStoredSession(JSON.stringify({ id, last: 5 })), { id, last: 5 });
    for (const bad of [null, "", "{", JSON.stringify({ id: "nope", last: 1 }), JSON.stringify({ id, last: "x" })]) assert.equal(parseStoredSession(bad), null);
  });
  it("builds the mirrored cookie (Lax, sliding, Domain only when the host is under it)", () => {
    const prod = buildSessionCookie(id, { domain: ".rentprompts.com", hostname: "www.rentprompts.com", secure: true });
    assert.equal(prod, `rp_sid=${id}; Path=/; Max-Age=1800; SameSite=Lax; Domain=.rentprompts.com; Secure`);
    const local = buildSessionCookie(id, { domain: ".rentprompts.com", hostname: "localhost", secure: false });
    assert.equal(local, `rp_sid=${id}; Path=/; Max-Age=1800; SameSite=Lax`);
    assert.match(buildSessionCookie("", { hostname: "localhost", secure: false, maxAge: 0 }), /Max-Age=0/);
    assert.ok(!buildSessionCookie(id, { domain: ".evilrentprompts.com", hostname: "rentprompts.com", secure: true }).includes("Domain"));
  });
});

describe("session_start entry", () => {
  const own = "www.rentprompts.com";
  const start = (referrer, search = "", landingRoute = "/") => deriveSessionStart({ referrer, ownHost: own, search, landingRoute });
  it("classifies referrers", () => {
    assert.equal(start("").entry, "direct");
    assert.equal(start("https://rentprompts.com/pricing").entry, "internal");
    assert.equal(start("https://www.google.com/").entry, "search_engine");
    assert.equal(start("https://t.co/abc").entry, "social");
    assert.equal(start("https://www.linkedin.com/feed").entry, "social");
    assert.equal(start("https://some-blog.example/post").entry, "external");
    assert.equal(start("not a url").entry, "direct");
  });
  it("utm wins and values are slug-sanitized", () => {
    assert.deepEqual(start("https://www.google.com/", "?utm_source=News Letter!&utm_medium=email&utm_campaign=Spring_Sale--2026"), {
      entry: "campaign", landingRoute: "/", utmSource: "news-letter", utmMedium: "email", utmCampaign: "spring_sale--2026", source: "other",
    });
    const nasty = start("", "?utm_source=<script>alert(1)</script>&utm_campaign=" + "a".repeat(200));
    assert.equal(nasty.utmSource, "script-alert-1-script");
    assert.equal(nasty.utmCampaign.length, 60);
    assert.equal(start("", "?utm_source=%%%").entry, "direct"); // nothing usable left
  });
  it("output survives meta sanitization", () => {
    const meta = start("https://www.google.com/", "?utm_source=g", "/pricing");
    assert.deepEqual(sanitizeClientMeta("explore.session_start", meta), { entry: "campaign", landingRoute: "/pricing", utmSource: "g", source: "other" });
  });
  it("names the traffic source (utm_source first, then the referring site)", () => {
    assert.equal(start("https://l.instagram.com/?u=x").source, "instagram");
    assert.equal(start("android-app://com.instagram.android/").source, "instagram");
    assert.equal(start("https://m.facebook.com/").source, "facebook");
    assert.equal(start("https://www.google.co.in/").source, "google");
    assert.equal(start("https://gemini.google.com/app").source, "gemini");
    assert.equal(start("https://chatgpt.com/").source, "chatgpt");
    assert.equal(start("", "?utm_source=chatgpt.com").source, "chatgpt");
    assert.equal(start("https://www.google.com/", "?utm_source=ig&utm_campaign=reel").source, "instagram");
    assert.equal(start("https://t.co/abc").source, "x");
    assert.equal(start("https://wa.me/123").source, "whatsapp");
    assert.equal(start("https://some-blog.example/post").source, "other");
    assert.equal(start("").source, undefined);
    assert.equal(start("https://rentprompts.com/pricing").source, undefined);
    assert.equal(trafficSourceOf("pinterest.com"), "pinterest");
    for (const s of TRAFFIC_SOURCES) assert.ok(sanitizeClientMeta("explore.session_start", { entry: "external", source: s }).source === s, s);
  });
  it("page_view ref", () => {
    assert.equal(classifyReferrer("", own), "direct");
    assert.equal(classifyReferrer("https://rentprompts.com/x", own), "internal");
    assert.equal(classifyReferrer("https://x.example/", own), "external");
  });
});

const ev = (t, sid = "s_a", extra = {}) => ({ id: `${t}-${Math.random()}`, t, at: 1, sid, ...extra });

describe("queue bounds", () => {
  it("evicts the oldest minor event first when full", () => {
    let q = [];
    q = enqueueBounded(q, ev("explore.session_start"), 3);
    q = enqueueBounded(q, ev("explore.page_view", "s_a", { p: "/1" }), 3);
    q = enqueueBounded(q, ev("engage.paywall_shown"), 3);
    q = enqueueBounded(q, ev("commerce.checkout_started"), 3);
    assert.deepEqual(q.map((e) => e.t), ["explore.session_start", "engage.paywall_shown", "commerce.checkout_started"]);
  });
  it("evicts the oldest event when everything is important; drops an incoming minor one", () => {
    let q = [ev("explore.session_start"), ev("engage.paywall_shown")];
    q = enqueueBounded(q, ev("engage.error_shown"), 2);
    assert.deepEqual(q.map((e) => e.t), ["engage.paywall_shown", "engage.error_shown"]);
    assert.equal(enqueueBounded(q, ev("explore.page_view"), 2), q);
  });
  it("never exceeds MAX_QUEUE", () => {
    let q = [];
    for (let i = 0; i < MAX_QUEUE * 2; i++) q = enqueueBounded(q, ev(i % 2 ? "explore.page_view" : "engage.error_shown"));
    assert.equal(q.length, MAX_QUEUE);
  });
});

describe("batching and payload", () => {
  it("takes at most 20 events of a single session", () => {
    const q = Array.from({ length: 25 }, () => ev("explore.page_view"));
    assert.equal(takeBatch(q).batch.length, MAX_BATCH_EVENTS);
    assert.equal(takeBatch(q).rest.length, 5);
    const mixed = [ev("explore.page_view", "s_a"), ev("explore.page_view", "s_a"), ev("explore.page_view", "s_b")];
    assert.equal(takeBatch(mixed).batch.length, 2);
  });
  it("matches the beacon contract (D.1) and carries no identity", () => {
    const body = buildBatch(
      [ev("explore.page_view", "s_a", { id: "i1", p: "/pricing", m: { route: "/pricing", dwellMs: 10, scrollPct: 50, ref: "direct" } }), ev("referral.link_copied", "s_a", { id: "i2", m: {} })],
      1234, 1, { tz: "Asia/Kolkata", app: "web" },
    );
    assert.deepEqual(body, {
      v: 1, sid: "s_a", sent: 1234, consent: { analytics: true, v: 1 }, ctx: { tz: "Asia/Kolkata", app: "web" },
      events: [
        { id: "i1", t: "explore.page_view", at: 1, p: "/pricing", m: { route: "/pricing", dwellMs: 10, scrollPct: 50, ref: "direct" } },
        { id: "i2", t: "referral.link_copied", at: 1 },
      ],
    });
    assert.deepEqual(Object.keys(body).sort(), ["consent", "ctx", "events", "sent", "sid", "v"]);
    assert.ok(!JSON.stringify(body).includes('"sid":"s_a","sid"'));
  });
  it("revoke batch", () => {
    assert.deepEqual(buildRevokeBatch("s_a", 9, 1), { v: 1, sid: "s_a", sent: 9, consent: { analytics: false, v: 1 }, events: [] });
  });
  it("dedupe window", () => {
    const d = createDeduper(DEDUPE_WINDOW_MS);
    assert.equal(d.isDuplicate("a|/x", 0), false);
    assert.equal(d.isDuplicate("a|/x", DEDUPE_WINDOW_MS - 1), true);
    assert.equal(d.isDuplicate("a|/y", 10), false);
    assert.equal(d.isDuplicate("a|/x", DEDUPE_WINDOW_MS), false);
  });
});

describe("page timer", () => {
  it("counts foreground time only and keeps max scroll; finish is single-shot", () => {
    let t = 0;
    const timer = createPageTimer(() => t);
    timer.start({ path: "/a", route: "/a", ref: "direct" }, true);
    t = 1000; timer.scroll(40); timer.scroll(20);
    timer.hide();
    t = 50_000; // backgrounded
    timer.show();
    t = 52_000; timer.scroll(130.4);
    assert.deepEqual(timer.finish(), { path: "/a", route: "/a", ref: "direct", dwellMs: 3000, scrollPct: 100, enteredAt: 0 });
    assert.equal(timer.finish(), null);
  });
  it("starts paused when the tab is hidden and ignores untracked pages", () => {
    let t = 0;
    const timer = createPageTimer(() => t);
    timer.start({ path: "/a", route: "/a", ref: "internal" }, false);
    t = 9000; timer.show(); t = 9500;
    assert.equal(timer.finish().dwellMs, 500);
    timer.start(null, true);
    assert.equal(timer.finish(), null);
  });
});

// ── Tracker with a fake environment ───────────────────────────────────────────

function harness(opts = {}) {
  const h = { now: 1_000_000, n: 0, consent: opts.consent ?? true, disabled: false, sent: [], timers: [], sessionIsNew: true, sid: "s_sess", cleared: 0, failSends: 0 };
  h.env = {
    now: () => h.now,
    uuid: () => `id-${++h.n}`,
    hasConsent: () => h.consent,
    disabled: () => h.disabled,
    consentVersion: 1,
    ctx: () => ({ tz: "UTC", app: "web" }),
    touchSession: () => {
      const r = { id: h.sid, isNew: h.sessionIsNew };
      h.sessionIsNew = false;
      return r;
    },
    clearSession: () => { h.cleared++; },
    sessionStartMeta: () => ({ entry: "direct", landingRoute: "/", bogus: "dropped" }),
    currentPath: () => "/pricing",
    sanitize: sanitizeClientMeta,
    send: async (body, mode) => {
      h.sent.push({ body: JSON.parse(body), mode });
      return h.failSends-- <= 0;
    },
    setTimer: (fn, ms) => { const t = { fn, ms }; h.timers.push(t); return t; },
    clearTimer: (t) => { h.timers = h.timers.filter((x) => x !== t); },
  };
  h.tracker = createTracker(h.env);
  return h;
}
const flushMicrotasks = () => new Promise((r) => setImmediate(r));

describe("tracker", () => {
  it("queues nothing without consent and never touches the session", () => {
    const h = harness({ consent: false });
    h.tracker.track("engage.paywall_shown", { reason: "guest_limit" });
    h.tracker.enter();
    h.tracker.pageView({ path: "/a", route: "/a", ref: "direct", dwellMs: 1, scrollPct: 1 });
    assert.equal(h.tracker.size(), 0);
    assert.equal(h.timers.length, 0);
    h.tracker.flush(true);
    assert.equal(h.sent.length, 0);
  });
  it("is a no-op when disabled (kill switch / automation)", () => {
    const h = harness();
    h.disabled = true;
    h.tracker.track("referral.link_copied");
    assert.equal(h.tracker.size(), 0);
  });
  it("opens a session with explore.session_start before the first event, with sanitized meta", () => {
    const h = harness();
    h.tracker.track("engage.paywall_shown", { reason: "guest_limit", email: "a@b.com" });
    h.tracker.flush();
    const { body } = h.sent[0];
    assert.deepEqual(body.events.map((e) => e.t), ["explore.session_start", "engage.paywall_shown"]);
    assert.deepEqual(body.events[0].m, { entry: "direct", landingRoute: "/" });
    assert.deepEqual(body.events[1].m, { reason: "guest_limit" });
    assert.equal(body.events[1].p, "/pricing");
    assert.equal(body.sid, "s_sess");
    assert.deepEqual(body.consent, { analytics: true, v: 1 });
    assert.equal(body.sent, h.now);
  });
  it("flushes at 10 events and arms a 5 s timer for fewer", () => {
    const h = harness();
    h.tracker.track("engage.error_shown", { code: "network" });
    assert.equal(h.timers.length, 1);
    assert.equal(h.timers[0].ms, FLUSH_INTERVAL_MS);
    assert.equal(h.sent.length, 0);
    for (let i = 0; i < 8; i++) { h.now += 5000; h.tracker.track("engage.error_shown", { code: "network" }); }
    assert.equal(h.sent.length, 1);
    assert.equal(h.sent[0].body.events.length, 10);
    assert.equal(h.tracker.size(), 0);
    assert.equal(h.sent[0].mode, "fetch");
  });
  it("drops the same (type, path) within 1.5 s", () => {
    const h = harness();
    h.tracker.track("referral.link_copied");
    h.now += 1000;
    h.tracker.track("referral.link_copied");
    h.now += 600;
    h.tracker.track("referral.link_copied");
    h.tracker.flush();
    assert.equal(h.sent[0].body.events.filter((e) => e.t === "referral.link_copied").length, 2);
  });
  it("sends via beacon on unload", () => {
    const h = harness();
    h.tracker.track("referral.link_copied");
    h.tracker.flush(true);
    assert.equal(h.sent[0].mode, "beacon");
  });
  it("page_view carries the left page's path, dwell and scroll", () => {
    const h = harness();
    h.tracker.pageView({ path: "/product/x", route: "/product/[slug]", ref: "internal", dwellMs: 4200, scrollPct: 80 });
    h.tracker.flush();
    const view = h.sent[0].body.events[1];
    assert.deepEqual(view, { id: view.id, t: "explore.page_view", at: h.now, p: "/product/x", m: { route: "/product/[slug]", dwellMs: 4200, scrollPct: 80, ref: "internal" } });
  });
  it("retries once with the same event ids, then gives up", async () => {
    const h = harness();
    h.failSends = 1;
    h.tracker.track("referral.link_copied");
    h.tracker.flush();
    await flushMicrotasks();
    h.timers.at(-1).fn(); // retry delay elapsed
    await flushMicrotasks();
    assert.equal(h.sent.length, 2);
    assert.deepEqual(h.sent[1].body, h.sent[0].body);

    const g = harness();
    g.failSends = 99;
    g.tracker.track("referral.link_copied");
    g.tracker.flush();
    await flushMicrotasks();
    g.timers.at(-1).fn();
    await flushMicrotasks();
    assert.equal(g.sent.length, 2); // one retry only
  });
  it("skips the retry when consent was withdrawn meanwhile", async () => {
    const h = harness();
    h.failSends = 1;
    h.tracker.track("referral.link_copied");
    h.tracker.flush();
    await flushMicrotasks();
    h.consent = false;
    h.timers.at(-1).fn();
    await flushMicrotasks();
    assert.equal(h.sent.length, 1);
  });
  it("revoke clears the queue, sends {consent:{analytics:false}} and forgets the session", () => {
    const h = harness();
    h.tracker.track("referral.link_copied");
    h.consent = false;
    h.tracker.revoke();
    assert.equal(h.tracker.size(), 0);
    assert.equal(h.timers.length, 0);
    assert.equal(h.cleared, 1);
    assert.equal(h.sent.length, 1);
    assert.deepEqual(h.sent[0].body, { v: 1, sid: "s_sess", sent: h.now, consent: { analytics: false, v: 1 }, events: [] });
    assert.equal(h.sent[0].mode, "beacon");
    h.tracker.flush(true);
    assert.equal(h.sent.length, 1); // nothing more leaves
  });
  it("a rotated session starts a new batch with its own session_start", () => {
    const h = harness();
    h.tracker.track("referral.link_copied");
    h.sid = "s_next";
    h.sessionIsNew = true;
    h.now += 31 * 60 * 1000;
    h.tracker.track("engage.error_shown", { code: "network" });
    h.tracker.flush();
    assert.deepEqual(h.sent.map((s) => s.body.sid), ["s_sess", "s_next"]);
    assert.deepEqual(h.sent[1].body.events.map((e) => e.t), ["explore.session_start", "engage.error_shown"]);
  });
  it("every emitted type is a client-allowed type (server drops anything else)", () => {
    assert.ok(isClientActivityType("explore.page_view") && isClientActivityType("engage.paywall_shown"));
    assert.ok(!isClientActivityType("run.completed"));
  });
});

describe("accuracy fixes (QA round 1)", () => {
  const id = "s_11111111-1111-4111-8111-111111111111";
  it("starts a new session when a visitor arrives through a different campaign, never when arriving without one", () => {
    const stored = { id, last: 1000, campaign: "news|email|oct" };
    assert.equal(rotateSession(stored, 2000, () => "x", "news|email|oct").isNew, false);
    assert.equal(rotateSession(stored, 2000, () => "x", null).isNew, false);
    const r = rotateSession(stored, 2000, () => "s_new", "ads|cpc|diwali");
    assert.equal(r.isNew, true);
    assert.equal(r.session.campaign, "ads|cpc|diwali");
    assert.equal(rotateSession({ id, last: 1000 }, 2000, () => "s_new", "ads|cpc|diwali").isNew, true);
  });
  it("derives a campaign key from utm parameters only", () => {
    assert.equal(campaignKey("?utm_source=Google&utm_medium=CPC&utm_campaign=Diwali&x=1"), "google|cpc|diwali");
    assert.equal(campaignKey("?utm_source=news"), "news||");
    assert.equal(campaignKey("?ref=abc"), null);
    assert.equal(campaignKey(""), null);
  });
  it("places a page view at the time the page was entered", () => {
    const h = harness();
    h.tracker.enter();
    h.tracker.pageView({ path: "/a", route: "/a", ref: "direct", dwellMs: 40_000, scrollPct: 10, enteredAt: h.now - 60_000 });
    h.tracker.flush();
    const pv = h.sent[0].body.events.find((e) => e.t === "explore.page_view");
    assert.equal(pv.at, h.now - 60_000);
  });
  it("never opens a new session for the page being left", () => {
    const h = harness();
    h.tracker.enter(); // session s_sess
    h.sid = "s_other"; h.sessionIsNew = true; // the session would rotate on the next touch
    h.tracker.pageView({ path: "/a", route: "/a", ref: "direct", dwellMs: 5000, scrollPct: 10 });
    h.tracker.flush();
    const evs = h.sent.flatMap((x) => x.body.events.map((e) => ({ t: e.t, sid: x.body.sid })));
    assert.deepEqual(evs.filter((e) => e.t === "explore.page_view").map((e) => e.sid), ["s_sess"]);
    assert.equal(evs.filter((e) => e.t === "explore.session_start").length, 1);
  });
  it("marks a resumed page as a continuation and drops the redirect-only remainder", () => {
    const h = harness();
    h.tracker.enter();
    h.tracker.pageView({ path: "/a", route: "/a", ref: "internal", dwellMs: 1200, scrollPct: 0, continued: true });
    h.tracker.pageView({ path: "/b", route: "/b", ref: "internal", dwellMs: 9000, scrollPct: 0, continued: true });
    h.tracker.flush();
    const pvs = h.sent[0].body.events.filter((e) => e.t === "explore.page_view");
    assert.deepEqual(pvs.map((e) => [e.p, e.m.cont]), [["/b", 1]]);
  });
  it("records the campaign-aware touch only on page entry", () => {
    const h = harness();
    const calls = [];
    h.env.touchSession = (o) => { calls.push(o?.campaign ?? null); return { id: "s_sess", isNew: calls.length === 1 }; };
    h.env.campaign = () => "ads|cpc|x";
    const t = createTracker(h.env);
    t.enter();
    t.track("engage.cta_clicked", { cta: "generate" });
    assert.deepEqual(calls, ["ads|cpc|x", null]);
  });
});
