import test from "node:test";
import assert from "node:assert/strict";
import {
  ANSWER_ENGINE_BOTS,
  DISALLOWED_PATHS,
  buildRobotsRules,
} from "../../lib/seo/robotsRules.ts";

test("non-production disallows everything for every crawler", () => {
  assert.deepEqual(buildRobotsRules(false), [{ userAgent: "*", disallow: "/" }]);
});

test("production keeps the default group with the full disallow list", () => {
  const star = buildRobotsRules(true).find((r) => r.userAgent === "*");
  assert.equal(star.allow, "/");
  assert.deepEqual(star.disallow, DISALLOWED_PATHS);
});

test("answer-engine bots are named, allowed, and repeat every disallow", () => {
  const group = buildRobotsRules(true).find((r) => Array.isArray(r.userAgent));
  assert.deepEqual(group.userAgent, ANSWER_ENGINE_BOTS);
  assert.equal(group.allow, "/");
  // A named group replaces the `*` group for that bot, so a missing path here
  // would silently open it to that bot.
  assert.deepEqual(group.disallow, DISALLOWED_PATHS);
});

test("account, checkout and API paths stay blocked", () => {
  for (const p of ["/api/", "/dashboard", "/checkout", "/profile", "/purchases", "/payout"]) {
    assert.ok(DISALLOWED_PATHS.includes(p), p);
  }
});

test("training crawlers are not given a rule (policy is undecided)", () => {
  const named = ANSWER_ENGINE_BOTS.map((b) => b.toLowerCase());
  for (const bot of ["gptbot", "claudebot", "google-extended", "ccbot"]) {
    assert.ok(!named.includes(bot), bot);
  }
});
