// Every page in the app/ tree is either tracked by the activity tracker (normalizePath knows its route) or one of the
// pages deliberately never tracked (auth tokens, admin). A new page that is neither fails this test, so a page can't
// silently go untracked. Run: pnpm test:unit
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { normalizePath } from "../lib/activity/normalize.ts";

/** Pages that are intentionally NOT tracked, and why. */
const NOT_TRACKED = new Map([
  ["/reset-password", "carries a password-reset token"],
  ["/verify-email", "carries an e-mail verification token"],
]);
const NOT_TRACKED_PREFIX = [/^\/admin(\/|$)/, /^\/dashboard\/analytics\/admin(\/|$)/, /^\/api(\/|$)/];

function pageRoutes(dir = "app", parts = []) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      if (name === "node_modules" || name.startsWith("_")) continue;
      const seg = (name.startsWith("(") && name.endsWith(")")) || name.startsWith("@") ? null : name;
      out.push(...pageRoutes(p, seg ? [...parts, seg] : parts));
    } else if (/^page\.(tsx|ts|jsx|js|mdx)$/.test(name)) {
      out.push("/" + parts.join("/"));
    }
  }
  return [...new Set(out.map((r) => (r === "/" ? "/" : r.replace(/\/$/, ""))))];
}

/** A concrete example path for a route template. */
const sample = (route) => route.replace(/\[\[\.\.\.[^\]]+\]\]/g, "x").replace(/\[\.\.\.[^\]]+\]/g, "x").replace(/\[[^\]]+\]/g, "sample-1");

describe("page coverage", () => {
  const routes = pageRoutes();
  it("finds the app pages", () => assert.ok(routes.length > 50, `only ${routes.length} pages found`));
  for (const route of routes) {
    it(route, () => {
      const excluded = NOT_TRACKED.has(route) || NOT_TRACKED_PREFIX.some((re) => re.test(route));
      const n = normalizePath(sample(route));
      if (excluded) assert.equal(n, null, `${route} must never be tracked (${NOT_TRACKED.get(route) ?? "admin/api"})`);
      else assert.equal(n?.route, route.replace(/\[\[\.\.\.([^\]]+)\]\]/, "[[...$1]]"), `${route} is not tracked: add it to ROUTE_TEMPLATES in lib/activity/normalize.ts (or to NOT_TRACKED here with a reason)`);
    });
  }
});
