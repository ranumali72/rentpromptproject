import test from "node:test";
import assert from "node:assert/strict";
import { isProdSite, seoMetadataOn, indexRobots } from "../../lib/seo/env.ts";

function withEnv(env, fn) {
  const saved = { SERVER_ENV: process.env.SERVER_ENV, SEO_PREVIEW: process.env.SEO_PREVIEW };
  for (const [k, v] of Object.entries(env)) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
  try {
    fn();
  } finally {
    for (const [k, v] of Object.entries(saved)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
}

const NOINDEX = { index: false, follow: false };

test("production: full metadata and indexable", () => {
  withEnv({ SERVER_ENV: "prod", SEO_PREVIEW: undefined }, () => {
    assert.equal(isProdSite(), true);
    assert.equal(seoMetadataOn(), true);
    assert.deepEqual(indexRobots(), { index: true, follow: true });
  });
});

test("beta with SEO_PREVIEW=true: production metadata, but NEVER indexable", () => {
  withEnv({ SERVER_ENV: "beta", SEO_PREVIEW: "true" }, () => {
    assert.equal(isProdSite(), false);
    assert.equal(seoMetadataOn(), true);
    assert.deepEqual(indexRobots(), NOINDEX);
  });
});

test("beta without the switch (or any other value): preview metadata off, noindex", () => {
  for (const preview of [undefined, "", "false", "1", "TRUE"]) {
    withEnv({ SERVER_ENV: "beta", SEO_PREVIEW: preview }, () => {
      assert.equal(seoMetadataOn(), false);
      assert.deepEqual(indexRobots(), NOINDEX);
    });
  }
});

test("SERVER_ENV unset is never treated as production", () => {
  withEnv({ SERVER_ENV: undefined, SEO_PREVIEW: "true" }, () => {
    assert.equal(isProdSite(), false);
    assert.deepEqual(indexRobots(), NOINDEX);
  });
});
