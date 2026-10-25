import test from "node:test";
import assert from "node:assert/strict";
import {
  buildDetailMetadata,
  normalizeSegment,
  stripHtml,
  META_DESCRIPTION_MAX,
  SITE_URL,
} from "../../lib/seo/metadata.ts";

const app = {
  slug: "logo-maker",
  name: "Logo Maker",
  description: "<p>Make <b>logos</b> &amp; icons.</p>",
};
const build = (over = {}) =>
  buildDetailMetadata({ data: app, type: "ai-apps", slug: "Logo-Maker", isProd: true, ...over });

test("canonical and og:url use the record's slug, one leading slash", () => {
  const m = build();
  assert.equal(m.alternates.canonical, "/ai-apps/logo-maker");
  assert.equal(m.openGraph.url, `${SITE_URL}/ai-apps/logo-maker`);
});

test("route prefixes with stray slashes never produce '//' in URLs", () => {
  for (const type of ["/ai-academy/course", "ai-academy/course/", "//ai-academy/course"]) {
    const m = build({ type });
    assert.equal(m.alternates.canonical, "/ai-academy/course/logo-maker");
    assert.ok(!m.openGraph.url.replace("https://", "").includes("//"), m.openGraph.url);
  }
  assert.equal(normalizeSegment("/a/b/"), "a/b");
});

test("title and description come from the record; HTML is stripped", () => {
  const m = build();
  assert.equal(m.title, "Logo Maker");
  assert.equal(m.description, "Make logos & icons.");
});

test("meta.title / meta.description (CMS SEO fields) take priority", () => {
  const m = build({
    data: { ...app, meta: { title: "SEO Title", description: "SEO description" } },
  });
  assert.equal(m.title, "SEO Title");
  assert.equal(m.description, "SEO description");
});

test("descriptions are capped for search snippets", () => {
  const m = build({ data: { ...app, description: "word ".repeat(200) } });
  assert.ok(m.description.length <= META_DESCRIPTION_MAX);
  assert.ok(m.description.endsWith("…"));
});

test("a record with no description falls back to a title-based sentence", () => {
  const m = build({ data: { slug: "x", name: "Thing" } });
  assert.match(m.description, /Thing/);
});

test("missing record: noindex, no canonical, no generic indexable page", () => {
  for (const data of [null, undefined, "nope"]) {
    const m = build({ data });
    assert.deepEqual(m.robots, { index: false, follow: false });
    assert.equal(m.alternates, undefined);
    assert.equal(m.openGraph, undefined);
  }
});

test("non-production: noindex and never a canonical to the production host", () => {
  const m = build({ isProd: false });
  assert.deepEqual(m.robots, { index: false, follow: false });
  assert.equal(m.alternates, undefined);
});

test("open graph and twitter are complete", () => {
  const m = build({ ogType: "article" });
  assert.equal(m.openGraph.type, "article");
  assert.equal(m.openGraph.siteName, "RentPrompts");
  assert.equal(m.twitter.card, "summary_large_image");
  assert.ok(m.openGraph.images[0].url.startsWith("https://"));
  assert.equal(m.openGraph.images[0].alt, "Logo Maker");
});

test("og image prefers meta.image, then first record image, then the fallback", () => {
  const withMeta = build({ data: { ...app, meta: { image: { url: "https://x/m.png" } } } });
  assert.equal(withMeta.openGraph.images[0].url, "https://x/m.png");
  const withImg = build({ data: { ...app, images: [{ image: { url: "https://x/i.png" } }] } });
  assert.equal(withImg.openGraph.images[0].url, "https://x/i.png");
  assert.match(build().openGraph.images[0].url, /^https:\/\//);
});

test("slugs with reserved characters are encoded in canonical paths", () => {
  const m = build({ data: { ...app, slug: "a b" } });
  assert.equal(m.alternates.canonical, "/ai-apps/a%20b");
});

test("no staging or local hosts appear in generated metadata", () => {
  assert.ok(!/localhost|beta\.|revamp\./.test(JSON.stringify(build())));
});

test("stripHtml: empty input, entities, whitespace", () => {
  assert.equal(stripHtml(""), "");
  assert.equal(stripHtml("<p>a</p>\n\n<p>b&nbsp;&lt;c&gt;</p>"), "a b <c>");
});
