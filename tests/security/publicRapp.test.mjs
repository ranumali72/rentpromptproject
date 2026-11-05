import test from "node:test";
import assert from "node:assert/strict";
import { toPublicRapp, toPublicModel, toPublicCreator } from "../../lib/publicRapp.ts";

// Fake, obviously non-secret values: the point is which KEYS survive.
const rapp = () => ({
  id: "a1",
  name: "App",
  slug: "app",
  creatorName: "jane",
  model: {
    id: "m1",
    name: "some-model",
    type: "image",
    mediaCapabilities: { image: { maxInputImages: 4 } },
    settings: [{ name: "output_format", defaultValueString: "png" }],
    prodkeys: { replicate: { apikey: "FAKE-PROD-KEY" } },
    testkeys: { replicate: { apikey: "FAKE-TEST-KEY" } },
    createdBy: "admin-1",
    updatedBy: "admin-2",
  },
  creator: {
    id: "u1",
    user_name: "jane",
    profileImage: { url: "https://example.test/a.webp" },
    email: "jane@example.test",
    coinBalance: 12.5,
    loginHistory: [{ ip: "203.0.113.7" }],
    sessions: [{ id: "sess-1" }],
    genInfo: { gender: "x" },
    rapps: ["r1"],
  },
});

test("model keeps what the run form reads and loses provider keys", () => {
  const out = toPublicRapp(rapp());
  assert.equal(out.model.mediaCapabilities.image.maxInputImages, 4);
  assert.equal(out.model.settings[0].name, "output_format");
  for (const f of ["prodkeys", "testkeys", "createdBy", "updatedBy"]) {
    assert.ok(!(f in out.model), f);
  }
  assert.ok(!JSON.stringify(out).includes("FAKE-"));
});

test("creator is reduced to identity and avatar", () => {
  const out = toPublicRapp(rapp());
  assert.deepEqual(Object.keys(out.creator).sort(), ["id", "profileImage", "user_name"]);
  const json = JSON.stringify(out);
  for (const leaked of ["jane@example.test", "coinBalance", "203.0.113.7", "sess-1", "genInfo"]) {
    assert.ok(!json.includes(leaked), leaked);
  }
});

test("everything else on the app passes through, and the input is not mutated", () => {
  const input = rapp();
  const before = JSON.stringify(input);
  const out = toPublicRapp(input);
  assert.equal(out.name, "App");
  assert.equal(out.creatorName, "jane");
  assert.equal(JSON.stringify(input), before);
});

test("idempotent, and tolerant of missing or unpopulated relations", () => {
  const once = toPublicRapp(rapp());
  assert.deepEqual(toPublicRapp(once), once);
  assert.equal(toPublicModel(undefined), undefined);
  assert.equal(toPublicModel("model-id"), "model-id");
  assert.equal(toPublicCreator(null), null);
  assert.equal(toPublicCreator("user-id"), "user-id");
  const bare = toPublicRapp({ id: "x" });
  assert.equal(bare.model, undefined);
  assert.equal(bare.creator, undefined);
});
