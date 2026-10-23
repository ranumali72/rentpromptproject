import test from "node:test";
import assert from "node:assert/strict";
import { fetchModelBySlug, fetchModelBySlugForPage } from "../../services/models/modelServices.ts";

const realFetch = globalThis.fetch;
test.afterEach(() => {
  globalThis.fetch = realFetch;
});

test("returns the body unchanged on success", async () => {
  globalThis.fetch = async () => new Response(JSON.stringify({ data: { id: "m" }, needsRedirect: false }), { status: 200 });
  assert.deepEqual(await fetchModelBySlugForPage("flux"), { data: { id: "m" }, needsRedirect: false });
});

test("a JSON 404 body passes through (page renders with no model, as before)", async () => {
  globalThis.fetch = async () => new Response(JSON.stringify({ success: false }), { status: 404 });
  assert.deepEqual(await fetchModelBySlugForPage("nope"), { success: false });
});

test("non-JSON edge error and network failure give null instead of throwing", async () => {
  globalThis.fetch = async () => new Response("<html>502 Bad Gateway</html>", { status: 502 });
  assert.equal(await fetchModelBySlugForPage("x"), null);
  globalThis.fetch = async () => {
    throw new TypeError("fetch failed");
  };
  assert.equal(await fetchModelBySlugForPage("x"), null);
});

test("the client-facing fetchModelBySlug still throws, so client catch blocks behave as before", async () => {
  globalThis.fetch = async () => new Response("<html>502</html>", { status: 502 });
  await assert.rejects(() => fetchModelBySlug("x"));
});
