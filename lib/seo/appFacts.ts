// Pure builder for the visible "About this app" facts on an AI app page. Every
// line comes from a field the app record really has; a missing field simply
// drops its line, nothing is invented. Kept free of runtime imports and of the
// `@/` alias so node:test can load it directly (tests/seo/appFacts.test.mjs).

export interface AppFact {
  label: string;
  value: string;
  /** Root-relative link, when the value is a page on this site. */
  href?: string;
}

export interface AppInput {
  name: string;
  description?: string;
}

export interface AppFacts {
  intro: string;
  facts: AppFact[];
  inputs: AppInput[];
}

const OUTPUT_PLURAL: Record<string, string> = {
  image: "images",
  video: "videos",
  audio: "audio",
  text: "text",
};
const OUTPUT_LABEL: Record<string, string> = {
  image: "Image",
  video: "Video",
  audio: "Audio",
  text: "Text",
};
const MEDIA_INPUTS: Array<[key: string, label: string]> = [
  ["image", "Image input"],
  ["video", "Video input"],
  ["audio", "Audio input"],
  ["file", "File input"],
];

const MAX_INPUTS = 8;
const MAX_INPUT_DESCRIPTION = 160;

const plain = (value: unknown, max?: number): string => {
  if (typeof value !== "string") return "";
  const text = value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
  return max && text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
};

const formatAmount = (n: number): string => String(Math.round(n * 100) / 100);

const formatDate = (value: unknown): string | undefined => {
  if (typeof value !== "string") return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
};

/**
 * `totalPrice` is the number the page already shows next to the coin icon
 * (Joules). Returns null when the record has too little to say anything useful.
 */
export function buildAppFacts(rapp: any, totalPrice: number): AppFacts | null {
  const name = plain(rapp?.name);
  if (!name) return null;

  const type = typeof rapp?.modelType === "string" ? rapp.modelType : "";
  const modelName = plain(rapp?.modelName);
  const creator = plain(rapp?.creatorName ?? rapp?.user);

  let intro = `${name} is an AI app on RentPrompts`;
  if (creator) intro += ` by ${creator}`;
  if (OUTPUT_PLURAL[type]) intro += ` that generates ${OUTPUT_PLURAL[type]}`;
  if (modelName) intro += ` with the ${modelName} model`;
  intro += ".";

  const facts: AppFact[] = [];
  if (OUTPUT_LABEL[type]) facts.push({ label: "Output", value: OUTPUT_LABEL[type] });

  if (modelName) {
    const modelSlug = typeof rapp?.model?.slug === "string" ? rapp.model.slug : "";
    const modelRoute = OUTPUT_LABEL[rapp?.model?.type] ? rapp.model.type : type;
    facts.push({
      label: "Model",
      value: modelName,
      ...(modelSlug && OUTPUT_LABEL[modelRoute]
        ? { href: `/generate/${modelRoute}/${encodeURIComponent(modelSlug)}` }
        : {}),
    });
  }

  for (const [key, label] of MEDIA_INPUTS) {
    const cap = rapp?.mediaCapabilities?.[key];
    if (cap?.acceptsInput) {
      facts.push({ label, value: cap.optional ? "Optional" : "Required" });
    }
  }

  if (Number.isFinite(totalPrice)) {
    facts.push({
      label: "Cost to run",
      value: totalPrice === 0 ? "Free" : `${formatAmount(totalPrice)} Joules`,
    });
  }

  if (creator) {
    facts.push({
      label: "Creator",
      value: creator,
      href: `/users/${encodeURIComponent(creator)}`,
    });
  }

  const rating = Number(rapp?.rating);
  const ratingCount = Number(rapp?.ratingCount);
  if (rating > 0 && ratingCount > 0) {
    facts.push({
      label: "Rating",
      value: `${formatAmount(rating)} out of 5 from ${ratingCount} ${
        ratingCount === 1 ? "rating" : "ratings"
      }`,
    });
  }

  const published = formatDate(rapp?.approvedDate ?? rapp?.createdAt);
  if (published) facts.push({ label: "Published", value: published });

  const seen = new Set<string>();
  const inputs: AppInput[] = [];
  for (const variable of Array.isArray(rapp?.userVariables) ? rapp.userVariables : []) {
    const inputName = plain(variable?.displayName) || plain(variable?.name).replace(/^\$+/, "");
    if (!inputName || seen.has(inputName)) continue;
    seen.add(inputName);
    const description = plain(variable?.description, MAX_INPUT_DESCRIPTION);
    inputs.push({ name: inputName, ...(description ? { description } : {}) });
    if (inputs.length >= MAX_INPUTS) break;
  }

  return { intro, facts, inputs };
}
