/**
 * ModelSchema — server-rendered SEO markup for /generate/{type}/{slug} model pages.
 *
 * The interactive model UI ships as a client-only component, so these pages had
 * no crawlable heading and no structured data. This renders, in the server HTML:
 *  - a SoftwareApplication JSON-LD block (so the model is an indexable entity)
 *  - a BreadcrumbList JSON-LD block
 *  - an sr-only line naming the model and its type (the visible <h1> is in the model UI)
 *
 * Pure markup, no client JS.
 */
import { jsonLdHtml } from "@/app/utils/jsonLd";

type ModelLike = {
  name?: string;
  slug?: string;
  type?: string;
  description?: string;
  modelImage?: string | { url?: string } | Array<{ image?: { url?: string } }>;
  organization?: string;
  provider?: string;
};

const TYPE_LABEL: Record<string, string> = {
  image: "Image",
  video: "Video",
  text: "Text",
  audio: "Audio",
};

function resolveImage(modelImage: ModelLike["modelImage"]): string | null {
  if (!modelImage) return null;
  if (typeof modelImage === "string") return modelImage || null;
  if (Array.isArray(modelImage)) return modelImage[0]?.image?.url ?? null;
  return modelImage.url ?? null;
}

export default function ModelSchema({
  model,
  type,
}: {
  model: ModelLike;
  type: "image" | "video" | "text" | "audio";
}) {
  if (!model?.name || !model?.slug) return null;

  const baseUrl = "https://rentprompts.com";
  const typeLabel = TYPE_LABEL[type] ?? "AI";
  const url = `${baseUrl}/generate/${type}/${model.slug}`;
  const description =
    model.description ||
    `Run the ${model.name} AI ${type} model on RentPrompts — generate ${type} content instantly, pay only for what you use.`;
  const image = resolveImage(model.modelImage);
  const provider = model.organization || model.provider;

  const softwareAppJsonLd: Record<string, any> = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: model.name,
    description,
    applicationCategory: "AIApplication",
    operatingSystem: "Web",
    url,
    ...(image ? { image } : {}),
    ...(provider
      ? { author: { "@type": "Organization", name: provider } }
      : {}),
    publisher: { "@type": "Organization", name: "RentPrompts" },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { name: "Home", href: "/" },
      { name: "Generate", href: "/generate" },
      // /generate/<type> redirects; the canonical listing is /generate/models/<type>.
      { name: `${typeLabel} Models`, href: `/generate/models/${type}` },
      { name: model.name, href: `/generate/${type}/${model.slug}` },
    ].map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${baseUrl}${item.href}`,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(softwareAppJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(breadcrumbJsonLd) }}
      />
      {/* Not an <h1>: the model UI already server-renders a visible <h1> with the name. */}
      <p className="sr-only">
        {model.name} — AI {typeLabel} Model
      </p>
    </>
  );
}
