export type FaqItem = { question: string; answer: string };

const dupeKey = (q: string) => q.trim().replace(/\s+/g, " ").toLowerCase();

/**
 * Render-time guard for FAQ lists: drops malformed or blank rows, trims, removes repeated
 * questions (first wins). Anything unusable degrades to "no FAQ" so the section is not shown.
 */
export function normalizeFaq(raw: unknown, max = 20): FaqItem[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: FaqItem[] = [];
  for (const row of raw) {
    if (out.length >= max) break;
    const question = typeof row?.question === "string" ? row.question.trim() : "";
    const answer = typeof row?.answer === "string" ? row.answer.trim() : "";
    if (!question || !answer) continue;
    const k = dupeKey(question);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push({ question, answer });
  }
  return out;
}

const SUPPORT_EMAIL = "support@rentprompts.com";

// Listing names are creator-written: trim and cap so one odd name can't blow up a question.
const nameOr = (name: unknown, fallback: string) =>
  typeof name === "string" && name.trim() ? name.trim().slice(0, 80) : fallback;

/**
 * E-book FAQ (delivery / access / refunds — true for every e-book). Single source for the
 * visible FAQ and the page's FAQPage JSON-LD, which used to be two hand-copied lists.
 */
export const EBOOK_FAQS: FaqItem[] = [
  {
    question: "What format will I get?",
    answer:
      "Downloadable PDF, EPUB, or ZIP file — available instantly once your purchase is confirmed.",
  },
  {
    question: "How do I access my purchase?",
    answer:
      "Once your purchase is confirmed, the file becomes available from your account — no separate download link needed.",
  },
  {
    question: "Can I use it on multiple devices?",
    answer: "Yes — download the file to any device you use. There's no device limit.",
  },
  {
    question: "Is checkout secure?",
    answer: "Yes, all purchases go through a secure checkout flow.",
  },
  {
    // Must match /refundpolicy: no unconditional refund promise.
    question: "What if something's wrong with my purchase?",
    answer:
      "Contact support and we'll help sort it out. Refunds are handled under the RentPrompts Refund Policy — where a purchase is eligible, support will arrange it.",
  },
];

/**
 * AI app page FAQ. Answers are limited to what the app page and /refundpolicy actually do:
 * runs need a signed-in account and use credits, "Get Prompt" is a separate credit purchase,
 * and prompt-purchase refunds go through support under the Refund Policy.
 */
export function aiAppFaqs(name?: unknown): FaqItem[] {
  const app = nameOr(name, "this app");
  return [
    {
      question: `How do I use ${app}?`,
      answer:
        "Fill in the app's input form on this page and run it — the result appears right on the page. You need to be signed in to run an app.",
    },
    {
      question: "How much does it cost to run?",
      answer:
        "Each run uses credits from your RentPrompts balance, and the app's price is shown on this page. If you don't have enough credits you'll be told so, and you can add more from the Pricing page.",
    },
    {
      question: "What does “Get Prompt” do?",
      answer:
        "It unlocks the prompt behind this app so you can read and copy it, for the credit price shown when you confirm (some apps are free). Once unlocked it stays available on your account. You don't need it to run the app.",
    },
    {
      question: "What if the app or prompt doesn't work as expected?",
      answer: `Email ${SUPPORT_EMAIL} with the details and the transaction. Under the RentPrompts Refund Policy, if a purchased prompt doesn't work as intended, the credits are refunded to your RentPrompts account within 24 hours after review.`,
    },
    {
      question: "Can I rate this app?",
      answer:
        "Yes. Signed-in users can rate the app, and you can read what other users have said in the reviews section on this page.",
    },
  ];
}

/**
 * Product page FAQ for non-e-book digital products. The refund answer follows /refundpolicy,
 * which treats digital products as final sale and sends problems to support.
 */
export function productFaqs(name?: unknown): FaqItem[] {
  const product = nameOr(name, "this product");
  return [
    {
      question: `What do I get with ${product}?`,
      answer:
        "What's included is described in the description and images above. It's a digital product, so nothing is shipped.",
    },
    {
      question: "How do I get my purchase?",
      answer:
        "Access is instant after you buy. Your purchased products are listed on your Purchases page, where you can download them.",
    },
    {
      question: "How do I pay for it?",
      answer:
        "Products are bought with RentPrompts credits. If your balance is too low you'll be taken to the Pricing page to add more.",
    },
    {
      question: "Can I get a refund?",
      answer: `RentPrompts' Refund Policy treats digital products as final sale, so refunds are not generally available. If something is wrong with your purchase — a missing or broken file, for example — email ${SUPPORT_EMAIL} and we'll look into it.`,
    },
    {
      question: "How can I get help?",
      answer: `Use the Contact Us page or email ${SUPPORT_EMAIL} and include the product name.`,
    },
  ];
}

/** schema.org FAQPage for exactly the items that are visible on the page, or null when none. */
export function faqPageJsonLd(items: FaqItem[]) {
  if (items.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}
