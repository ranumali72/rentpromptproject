import test from "node:test";
import assert from "node:assert/strict";
import {
  buildSitemapEntries,
  parseLastModified,
  SITE_URL,
} from "../../lib/seo/sitemapEntries.ts";

const STATIC = [{ path: "/pricing", priority: 0.8 }];
const build = (data) => buildSitemapEntries(data, STATIC, ["/business/products/x"]);
const urls = (items) => items.map((i) => i.url);

test("always starts with the production homepage and lists static + business paths", () => {
  const items = build({});
  assert.equal(items[0].url, SITE_URL);
  assert.ok(urls(items).includes(`${SITE_URL}/pricing`));
  assert.ok(urls(items).includes(`${SITE_URL}/business/products/x`));
});

test("every URL uses the canonical origin and is absolute", () => {
  const items = build({
    apps: [{ slug: "a" }],
    blogs: [{ slug: "b" }],
    models: { image: [{ slug: "m" }] },
    categories: [{ value: "c" }],
  });
  for (const { url } of items) assert.ok(url.startsWith(`${SITE_URL}`), url);
  assert.ok(!items.some((i) => /localhost|beta\.|revamp\./.test(i.url)));
});

test("maps each content type to its public route", () => {
  const items = build({
    products: [{ slug: "p" }],
    apps: [{ slug: "a" }],
    blogs: [{ slug: "b" }],
    courses: [{ slug: "c" }],
    workshops: [{ slug: "w" }],
    bounties: [{ slug: "bo" }],
    models: {
      image: [{ slug: "mi" }],
      video: [{ slug: "mv" }],
      text: [{ slug: "mt" }],
      audio: [{ slug: "ma" }],
    },
    categories: [{ value: "cat" }],
  });
  const u = urls(items);
  for (const path of [
    "/product/p",
    "/ai-apps/a",
    "/blog/b",
    "/ai-academy/course/c",
    "/ai-academy/workshop/w",
    "/bounties/bo",
    "/generate/image/mi",
    "/generate/video/mv",
    "/generate/text/mt",
    "/generate/audio/ma",
    "/marketplace/category/cat",
  ]) {
    assert.ok(u.includes(`${SITE_URL}${path}`), path);
  }
});

test("skips records without a slug and de-dupes repeated slugs", () => {
  const items = build({
    apps: [{ slug: "" }, { slug: "dup" }, { slug: "dup" }, {}],
    categories: [{ value: "x" }, { value: "x" }, { value: "" }],
  });
  assert.equal(urls(items).filter((u) => u.endsWith("/ai-apps/dup")).length, 1);
  assert.equal(urls(items).filter((u) => u.includes("/ai-apps/")).length, 1);
  assert.equal(urls(items).filter((u) => u.includes("/marketplace/category/")).length, 1);
});

test("encodes slugs so reserved characters cannot break the XML/URL", () => {
  const items = build({ apps: [{ slug: "a b&c" }] });
  assert.ok(urls(items).includes(`${SITE_URL}/ai-apps/a%20b%26c`));
});

test("lastModified comes from real data only, never from 'now'", () => {
  const items = build({
    blogs: [
      { slug: "dated", updatedAt: "2026-03-01T10:00:00.000Z" },
      { slug: "undated" },
      { slug: "garbage", updatedAt: "not-a-date" },
    ],
  });
  const byUrl = Object.fromEntries(items.map((i) => [i.url, i]));
  assert.equal(
    byUrl[`${SITE_URL}/blog/dated`].lastModified.toISOString(),
    "2026-03-01T10:00:00.000Z",
  );
  assert.equal(byUrl[`${SITE_URL}/blog/undated`].lastModified, undefined);
  assert.equal(byUrl[`${SITE_URL}/blog/garbage`].lastModified, undefined);
  // static pages carry no invented date either
  assert.equal(byUrl[`${SITE_URL}/pricing`].lastModified, undefined);
});

test("model pages never get lastModified (their updatedAt moves on every generation)", () => {
  const items = build({
    models: { text: [{ slug: "gpt", updatedAt: "2026-10-01T00:00:00.000Z" }] },
  });
  const model = items.find((i) => i.url.endsWith("/generate/text/gpt"));
  assert.ok(model);
  assert.equal(model.lastModified, undefined);
});

test("redirecting and utility URLs are not produced by the builder", () => {
  const u = urls(build({}));
  for (const bad of ["/products", "/ai-apps", "/sign-in", "/sign-up", "/dashboard"]) {
    assert.ok(!u.includes(`${SITE_URL}${bad}`), bad);
  }
});

test("parseLastModified accepts ISO strings and Dates, rejects everything else", () => {
  assert.ok(parseLastModified("2026-01-02T00:00:00Z") instanceof Date);
  assert.ok(parseLastModified(new Date(0)) instanceof Date);
  assert.equal(parseLastModified(undefined), undefined);
  assert.equal(parseLastModified(12345), undefined);
  assert.equal(parseLastModified("nope"), undefined);
});
