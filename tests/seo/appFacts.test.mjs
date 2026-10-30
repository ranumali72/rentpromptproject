import test from "node:test";
import assert from "node:assert/strict";
import { buildAppFacts } from "../../lib/seo/appFacts.ts";

const app = () => ({
  name: "Product Airshot AI",
  modelType: "image",
  modelName: "gpt-image-1.5",
  model: { slug: "gpt-image-1-5", type: "image" },
  creatorName: "Iris",
  mediaCapabilities: {
    image: { acceptsInput: true, optional: false },
    video: { acceptsInput: false, optional: false },
    audio: { acceptsInput: false, optional: false },
  },
  userVariables: [
    { name: "$$product", displayName: "Product photo", description: "<p>A clear photo of the product</p>" },
    { name: "$$mood", description: "x".repeat(300) },
  ],
  rating: 4.5,
  ratingCount: 2,
  approvedDate: "2026-02-10T16:59:16.617Z",
});

const fact = (facts, label) => facts.facts.find((f) => f.label === label);

test("intro and facts come from the record's own fields", () => {
  const f = buildAppFacts(app(), 10.46);
  assert.equal(f.intro, "Product Airshot AI is an AI app on RentPrompts by Iris that generates images with the gpt-image-1.5 model.");
  assert.deepEqual(fact(f, "Output"), { label: "Output", value: "Image" });
  assert.deepEqual(fact(f, "Model"), { label: "Model", value: "gpt-image-1.5", href: "/generate/image/gpt-image-1-5" });
  assert.equal(fact(f, "Image input").value, "Required");
  assert.equal(fact(f, "Video input"), undefined);
  assert.equal(fact(f, "Cost to run").value, "10.46 Joules");
  assert.equal(fact(f, "Creator").href, "/users/Iris");
  assert.equal(fact(f, "Rating").value, "4.5 out of 5 from 2 ratings");
  assert.equal(fact(f, "Published").value, "10 Feb 2026");
});

test("inputs use display names, strip markup, cap length, and fall back to the variable name", () => {
  const { inputs } = buildAppFacts(app(), 1);
  assert.deepEqual(inputs[0], { name: "Product photo", description: "A clear photo of the product" });
  assert.equal(inputs[1].name, "mood");
  assert.ok(inputs[1].description.length <= 160 && inputs[1].description.endsWith("…"));
});

test("a rating is only stated when real ratings exist", () => {
  assert.equal(fact(buildAppFacts({ ...app(), rating: 5, ratingCount: 0 }, 1), "Rating"), undefined);
  assert.equal(fact(buildAppFacts({ ...app(), rating: 0, ratingCount: 3 }, 1), "Rating"), undefined);
  assert.equal(fact(buildAppFacts({ ...app(), rating: 5, ratingCount: 1 }, 1), "Rating").value, "5 out of 5 from 1 rating");
});

test("free apps say Free; optional inputs say Optional", () => {
  const f = buildAppFacts({ ...app(), mediaCapabilities: { image: { acceptsInput: true, optional: true } } }, 0);
  assert.equal(fact(f, "Cost to run").value, "Free");
  assert.equal(fact(f, "Image input").value, "Optional");
});

test("missing fields drop their line instead of being invented", () => {
  const f = buildAppFacts({ name: "Bare App" }, NaN);
  assert.equal(f.intro, "Bare App is an AI app on RentPrompts.");
  assert.deepEqual(f.facts, []);
  assert.deepEqual(f.inputs, []);
  assert.equal(buildAppFacts({}, 1), null);
  assert.equal(buildAppFacts(null, 1), null);
});

test("no model link without a real model slug, and creator names are URL-encoded", () => {
  const f = buildAppFacts({ ...app(), model: {}, creatorName: "Palak jain" }, 1);
  assert.equal(fact(f, "Model").href, undefined);
  assert.equal(fact(f, "Creator").href, "/users/Palak%20jain");
});

test("variable lists are de-duplicated and capped at 8", () => {
  const many = Array.from({ length: 12 }, (_, i) => ({ displayName: `Input ${i % 10}` }));
  const { inputs } = buildAppFacts({ ...app(), userVariables: many }, 1);
  assert.equal(inputs.length, 8);
  assert.equal(new Set(inputs.map((i) => i.name)).size, 8);
});
