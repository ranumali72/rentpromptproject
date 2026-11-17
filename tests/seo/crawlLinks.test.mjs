import test from "node:test";
import assert from "node:assert/strict";
import { buildCrawlLinks, humanizeSlug } from "../../lib/seo/crawlLinks.ts";

test("humanizeSlug makes readable anchor text", () => {
  assert.equal(humanizeSlug("my-cool_app"), "My Cool App");
});

test("builds one encoded link per slug under the base path", () => {
  const links = buildCrawlLinks([{ slug: "a-b" }, { slug: "c d&e" }], "/bounties");
  assert.deepEqual(links, [
    { href: "/bounties/a-b", label: "A B" },
    { href: "/bounties/c%20d%26e", label: "C D&E" },
  ]);
});

test("slashes around the base path are tolerated", () => {
  for (const base of ["generate/image", "/generate/image/", "//generate/image"]) {
    assert.equal(buildCrawlLinks([{ slug: "x" }], base)[0].href, "/generate/image/x");
  }
});

test("skips empty, missing and repeated slugs", () => {
  const links = buildCrawlLinks(
    [{ slug: "a" }, { slug: "a" }, { slug: "" }, { slug: "  " }, {}, null, { slug: 5 }],
    "/x",
  );
  assert.deepEqual(links.map((l) => l.href), ["/x/a"]);
});

test("caps the list and tolerates missing input", () => {
  const many = Array.from({ length: 10 }, (_, i) => ({ slug: `s${i}` }));
  assert.equal(buildCrawlLinks(many, "/x", 4).length, 4);
  assert.deepEqual(buildCrawlLinks(undefined, "/x"), []);
  assert.deepEqual(buildCrawlLinks(null, "/x"), []);
});
