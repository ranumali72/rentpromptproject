// Unit tests for lib/faq.ts — static FAQ lists, render-time guard and FAQPage JSON-LD.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  EBOOK_FAQS,
  aiAppFaqs,
  faqPageJsonLd,
  normalizeFaq,
  productFaqs,
} from "../../lib/faq.ts";

const lists = {
  ebook: EBOOK_FAQS,
  aiApp: aiAppFaqs("Sticker Maker"),
  product: productFaqs("Prompt Pack"),
};

describe("normalizeFaq", () => {
  it("returns [] for missing / non-array / malformed data", () => {
    for (const bad of [undefined, null, "x", 3, {}, [null, "s", { question: 1, answer: "a" }]]) {
      assert.deepEqual(normalizeFaq(bad), []);
    }
  });

  it("drops blank questions or answers and trims the rest", () => {
    assert.deepEqual(
      normalizeFaq([
        { question: "  Q1? ", answer: " A1 " },
        { question: "", answer: "A" },
        { question: "Q", answer: "   " },
      ]),
      [{ question: "Q1?", answer: "A1" }],
    );
  });

  it("removes duplicate questions case/space-insensitively, first wins", () => {
    assert.deepEqual(
      normalizeFaq([
        { question: "Is it   free?", answer: "one" },
        { question: "IS IT FREE?", answer: "two" },
      ]),
      [{ question: "Is it   free?", answer: "one" }],
    );
  });
});

describe("static lists", () => {
  for (const [label, list] of Object.entries(lists)) {
    it(`${label}: every row is usable and nothing is dropped by normalizeFaq`, () => {
      assert.ok(list.length >= 4);
      assert.deepEqual(normalizeFaq(list), list);
    });
  }

  it("AI app and product lists ask different questions from the e-book list and each other", () => {
    const q = (l) => new Set(l.map((x) => x.question.toLowerCase()));
    const [e, a, p] = [q(lists.ebook), q(lists.aiApp), q(lists.product)];
    for (const [x, y] of [[e, a], [e, p], [a, p]]) {
      for (const question of x) assert.ok(!y.has(question), `shared question: ${question}`);
    }
  });

  it("puts the listing name in the first question", () => {
    assert.match(aiAppFaqs("Sticker Maker")[0].question, /Sticker Maker/);
    assert.match(productFaqs("Prompt Pack")[0].question, /Prompt Pack/);
  });

  it("falls back to a generic name when the name is missing, blank or not a string", () => {
    for (const bad of [undefined, null, "", "   ", 42, {}]) {
      assert.match(aiAppFaqs(bad)[0].question, /this app/);
      assert.match(productFaqs(bad)[0].question, /this product/);
    }
  });

  it("caps a very long creator-written name", () => {
    const [first] = aiAppFaqs("x".repeat(500));
    assert.ok(first.question.length < 120);
  });

  it("refund answers never promise an unconditional refund", () => {
    const refund = productFaqs("P").find((f) => /refund/i.test(f.question));
    assert.match(refund.answer, /final sale|not generally available/i);
    assert.doesNotMatch(refund.answer, /money.?back|guarantee/i);
  });
});

describe("faqPageJsonLd", () => {
  it("is null for an empty list", () => {
    assert.equal(faqPageJsonLd([]), null);
  });

  it("mirrors exactly the given visible items", () => {
    const ld = faqPageJsonLd([{ question: "Q?", answer: "A." }]);
    assert.equal(ld["@type"], "FAQPage");
    assert.deepEqual(ld.mainEntity, [
      { "@type": "Question", name: "Q?", acceptedAnswer: { "@type": "Answer", text: "A." } },
    ]);
  });

  it("the e-book JSON-LD has one entry per visible e-book FAQ", () => {
    assert.equal(faqPageJsonLd(EBOOK_FAQS).mainEntity.length, EBOOK_FAQS.length);
  });
});
