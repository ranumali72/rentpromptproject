#!/usr/bin/env node
/**
 * SEO / AI-crawler smoke check. Read-only: it only sends GET requests.
 *
 *   node scripts/seo-smoke-check.mjs                       # http://localhost:3000
 *   BASE=https://rentprompts.com SAMPLE=60 node scripts/seo-smoke-check.mjs
 *
 * The target must run with SERVER_ENV=prod (anything else is intentionally
 * noindex, and this script will report that as failures).
 *
 * Exit code 0 = every check passed, 1 = at least one failed.
 */
const BASE = (process.env.BASE || "http://localhost:3000").replace(/\/$/, "");
const SAMPLE = Number(process.env.SAMPLE || 60);
const ORIGIN = "https://rentprompts.com"; // canonical origin expected in prod output

const UAS = {
  browser: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/124 Safari/537.36",
  googlebot: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  gptbot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.1; +https://openai.com/gptbot)",
  claudebot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)",
  perplexity: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)",
};

let failures = 0;
const section = (t) => console.log(`\n== ${t}`);
function check(ok, msg, detail) {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${msg}${!ok && detail ? `  -> ${detail}` : ""}`);
}

async function get(path, ua = "browser") {
  const res = await fetch(BASE + path, {
    redirect: "manual",
    headers: { "user-agent": UAS[ua] },
  });
  const body = res.status === 200 ? await res.text() : "";
  return { status: res.status, location: res.headers.get("location"), body };
}

function parse(html) {
  const canon = [...html.matchAll(/<link rel="canonical" href="([^"]*)"/g)].map((m) => m[1]);
  const robots = [...html.matchAll(/<meta name="robots" content="([^"]*)"/g)].map((m) => m[1]);
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || "";
  const description = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "";
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  let ldValid = true;
  for (const b of ld) {
    try {
      JSON.parse(b);
    } catch {
      ldValid = false;
    }
  }
  // Visible text a crawler gets without running JavaScript.
  const text = html
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return { canon, robots, title, description, h1, ldCount: ld.length, ldValid, textLen: text.length };
}

const norm = (u) => u.replace(/\/$/, "");
const typeOf = (p) =>
  p === "/" ? "home" : "/" + p.split("/").slice(1, p.startsWith("/generate/") || p.startsWith("/ai-academy/") ? 3 : 2).join("/");

// ---------------------------------------------------------------- sitemap
section("sitemap.xml");
const sm = await get("/sitemap.xml");
check(sm.status === 200, "sitemap returns 200", `status ${sm.status}`);
const locs = [...sm.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
check(sm.body.startsWith("<?xml") && sm.body.trimEnd().endsWith("</urlset>"), "well-formed <urlset>");
check(locs.length > 100, `has URLs (${locs.length})`);
check(new Set(locs).size === locs.length, "no duplicate URLs");
check(locs.every((u) => u.startsWith(ORIGIN + "/") || u === ORIGIN), "all URLs use the production origin");
const redirecting = ["/generate/text", "/generate/image", "/generate/video", "/generate/audio", "/products", "/ai-apps", "/sign-in", "/sign-up"];
check(!locs.some((u) => redirecting.includes(u.replace(ORIGIN, ""))), "no redirecting/utility URLs listed");

// ----------------------------------------------------------- sample pages
section(`sampled sitemap pages (${SAMPLE} of ${locs.length}, even stride)`);
const step = Math.max(1, Math.floor(locs.length / SAMPLE));
const sample = locs.filter((_, i) => i % step === 0).slice(0, SAMPLE).map((u) => u.replace(ORIGIN, "") || "/");
const rows = [];
for (const p of sample) {
  const r = await get(p);
  rows.push({ p, ...r, ...(r.status === 200 ? parse(r.body) : {}) });
}
const ok200 = rows.filter((r) => r.status === 200);
check(ok200.length === rows.length, "all sampled URLs return 200", rows.filter((r) => r.status !== 200).map((r) => `${r.status} ${r.p}`).join(", "));
check(ok200.every((r) => r.canon.length === 1), "exactly one canonical on each", ok200.filter((r) => r.canon.length !== 1).map((r) => r.p).join(", "));
check(ok200.every((r) => r.canon.length === 1 && norm(r.canon[0]) === norm(ORIGIN + (r.p === "/" ? "" : r.p))), "canonical equals the sitemap URL", ok200.filter((r) => r.canon.length === 1 && norm(r.canon[0]) !== norm(ORIGIN + (r.p === "/" ? "" : r.p))).map((r) => `${r.p} -> ${r.canon[0]}`).join(", "));
check(ok200.every((r) => !r.robots.some((x) => /noindex/.test(x))), "no noindex on sitemap pages", ok200.filter((r) => r.robots.some((x) => /noindex/.test(x))).map((r) => r.p).join(", "));
check(ok200.every((r) => r.robots.length <= 1), "no conflicting robots tags", ok200.filter((r) => r.robots.length > 1).map((r) => r.p).join(", "));
check(ok200.every((r) => r.title.length > 0), "every page has a <title>");
check(ok200.every((r) => r.description.length > 0), "every page has a meta description", ok200.filter((r) => !r.description).map((r) => r.p).join(", "));
check(ok200.every((r) => r.h1 >= 1), "every page has an <h1> in server HTML", ok200.filter((r) => r.h1 < 1).map((r) => r.p).join(", "));
check(ok200.every((r) => r.ldValid), "all JSON-LD parses", ok200.filter((r) => !r.ldValid).map((r) => r.p).join(", "));
const dupTitles = Object.entries(ok200.reduce((a, r) => ((a[r.title] = (a[r.title] || 0) + 1), a), {})).filter(([, n]) => n > 1);
check(dupTitles.length === 0, "no duplicate titles in the sample", dupTitles.map(([t, n]) => `${n}x "${t}"`).join("; "));
const thin = ok200.filter((r) => r.textLen < 300);
check(thin.length === 0, "server HTML has >=300 chars of visible text (content without JS)", thin.map((r) => `${r.p} (${r.textLen})`).join(", "));
const byType = {};
for (const r of ok200) (byType[typeOf(r.p)] ||= []).push(r.textLen);
console.log("      visible text without JS, by page type (median chars):");
for (const [t, a] of Object.entries(byType)) {
  a.sort((x, y) => x - y);
  console.log(`        ${t.padEnd(26)} n=${String(a.length).padStart(2)}  median=${a[Math.floor(a.length / 2)]}`);
}

// ---------------------------------------------------------- invalid slugs
section("invalid slugs return a real 404");
const bogus = ["/ai-apps/zz-nope-1", "/product/zz-nope-1", "/blog/zz-nope-1", "/bounties/zz-nope-1", "/ai-academy/course/zz-nope-1", "/ai-academy/workshop/zz-nope-1", "/generate/image/zz-nope-1", "/generate/text/zz-nope-1", "/generate/video/zz-nope-1", "/generate/audio/zz-nope-1", "/users/zz-nope-1", "/generate/models/zz-nope"];
for (const p of bogus) {
  const r = await get(p);
  check(r.status === 404, `404  ${p}`, `got ${r.status}`);
}

// ------------------------------------------------------------ utility pages
section("utility/private pages are noindex");
for (const p of ["/sign-in", "/sign-up", "/forgot-password", "/checkout", "/thank-you", "/payment-success", "/ai-games/stats"]) {
  const r = await get(p);
  const info = r.status === 200 ? parse(r.body) : null;
  check(r.status === 200 && info.robots.some((x) => /noindex/.test(x)) && info.canon.length === 0, `noindex, no canonical  ${p}`, r.status !== 200 ? `status ${r.status}` : `robots=${info?.robots} canon=${info?.canon}`);
}

// --------------------------------------------------------------- robots.txt
section("robots.txt");
const rb = await get("/robots.txt");
check(rb.status === 200 && /Sitemap: https:\/\/rentprompts\.com\/sitemap\.xml/.test(rb.body), "declares the sitemap");
const disallows = [...rb.body.matchAll(/^Disallow:\s*(\S+)/gim)].map((m) => m[1]);
const blocked = sample.filter((p) => disallows.some((d) => d !== "/" && p.startsWith(d)));
check(disallows.every((d) => d !== "/"), "does not disallow the whole site");
check(blocked.length === 0, "no sampled sitemap URL is blocked by robots.txt", blocked.join(", "));

// ---------------------------------------- AI crawlers see the same thing
section("search and AI crawlers get the same page as a browser");
const probe = sample.filter((_, i) => i % Math.max(1, Math.floor(sample.length / 6)) === 0).slice(0, 6);
for (const p of probe) {
  const base = await get(p, "browser");
  const bp = base.status === 200 ? parse(base.body) : null;
  for (const ua of ["googlebot", "gptbot", "claudebot", "perplexity"]) {
    const r = await get(p, ua);
    const rp = r.status === 200 ? parse(r.body) : null;
    check(r.status === base.status && rp && bp && rp.title === bp.title && rp.canon[0] === bp.canon[0] && Math.abs(rp.textLen - bp.textLen) < bp.textLen * 0.2, `${ua.padEnd(10)} ${p}`, `status ${r.status}/${base.status}`);
  }
}

// ---------------------------------------------------------------- llms.txt
section("llms.txt");
const ll = await get("/llms.txt");
check(ll.status === 200, "served");
const paths = [...ll.body.matchAll(/\]\(https:\/\/rentprompts\.com([^)]*)\)/g)].map((m) => m[1] || "/");
let bad = [];
for (const p of paths) {
  const r = await get(p);
  if (r.status !== 200) bad.push(`${r.status} ${p}`);
}
check(bad.length === 0, `every link in llms.txt returns 200 (${paths.length} links)`, bad.join(", "));

console.log(`\n${failures === 0 ? "ALL CHECKS PASSED" : failures + " CHECK(S) FAILED"} against ${BASE}`);
process.exit(failures === 0 ? 0 : 1);
