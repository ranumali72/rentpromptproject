import test from "node:test";
import assert from "node:assert/strict";
import { buildRssFeed, escapeXml } from "../../lib/seo/rss.ts";
import { cmsCanonicalPath } from "../../lib/seo/metadata.ts";

const channel = (items) => ({
  title: "RentPrompts Blog",
  link: "https://rentprompts.com/blog",
  selfLink: "https://rentprompts.com/blog/rss.xml",
  description: "Posts",
  items,
});

test("escapeXml escapes markup and strips invalid control characters", () => {
  assert.equal(escapeXml(`a & <b> "c" 'd'`), "a &amp; &lt;b&gt; &quot;c&quot; &apos;d&apos;");
  assert.equal(escapeXml("a\u0000b\u000Bc"), "abc");
});

test("feed is escaped, de-duplicated and skips items without a title or link", () => {
  const xml = buildRssFeed(
    channel([
      { title: "A & B", link: "https://rentprompts.com/blog/a", pubDate: "2026-10-01T00:00:00Z" },
      { title: "Dup", link: "https://rentprompts.com/blog/a" },
      { title: "", link: "https://rentprompts.com/blog/empty" },
      { title: "No link", link: "" },
    ]),
  );
  assert.equal(xml.match(/<item>/g).length, 1);
  assert.match(xml, /<title>A &amp; B<\/title>/);
  assert.match(xml, /<guid isPermaLink="true">https:\/\/rentprompts\.com\/blog\/a<\/guid>/);
});

test("lastBuildDate is the newest item date, and absent when no item has a valid date", () => {
  const dated = buildRssFeed(
    channel([
      { title: "Old", link: "https://rentprompts.com/blog/old", pubDate: "2026-01-01T00:00:00Z" },
      { title: "New", link: "https://rentprompts.com/blog/new", pubDate: "2026-09-01T00:00:00Z" },
    ]),
  );
  assert.match(dated, /<lastBuildDate>Tue, 01 Sep 2026 00:00:00 GMT<\/lastBuildDate>/);

  const undated = buildRssFeed(
    channel([{ title: "X", link: "https://rentprompts.com/blog/x", pubDate: "not a date" }]),
  );
  assert.ok(!undated.includes("lastBuildDate"));
  assert.ok(!undated.includes("<pubDate>"));
});

test("cmsCanonicalPath normalises CMS values to one root-relative path", () => {
  assert.equal(cmsCanonicalPath(undefined, "blog"), "/blog");
  assert.equal(cmsCanonicalPath("", "/blog/"), "/blog");
  assert.equal(cmsCanonicalPath("  community/ ", "x"), "/community");
  assert.equal(cmsCanonicalPath("/ai-games", "x"), "/ai-games");
});

test("cmsCanonicalPath keeps same-site URLs and ignores other hosts", () => {
  assert.equal(cmsCanonicalPath("https://rentprompts.com/marketplace", "x"), "/marketplace");
  assert.equal(cmsCanonicalPath("https://evil.example/marketplace", "fallback"), "/fallback");
  assert.equal(cmsCanonicalPath("http://", "fallback"), "/fallback");
  assert.equal(cmsCanonicalPath(42, "fallback"), "/fallback");
});
