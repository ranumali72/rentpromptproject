import { cache } from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import SharedChatView from "@/components/generate/SharedChatView";
import SharedChatUnavailable from "@/components/generate/SharedChatUnavailable";
import type { PublicShareFetch } from "@/services/chats/sharedChatServices";
import { imageUrl } from "@/app/utils/metadataforslug";

interface PageProps {
  params: Promise<{ shareId: string }>;
}

const FALLBACK_SHARE_IMAGE =
  "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.webp";

/**
 * Reads the frozen snapshot only — this never touches the source conversation,
 * which is what makes the sharing boundary hold even against direct API calls.
 *
 * cache() so generateMetadata and the page body share ONE request. Safe to reuse
 * verbatim: the endpoint is public and carries no cookie/user dependency.
 */
const fetchShared = cache(async (shareId: string): Promise<PublicShareFetch> => {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/shared-chats/public/${encodeURIComponent(shareId)}`,
      { cache: "no-store" },
    );
    if (res.ok) return { ok: true, chat: await res.json() };
    if (res.status === 410) {
      const body = await res.json().catch(() => ({}));
      return { ok: false, reason: body?.error === "expired" ? "expired" : "revoked" };
    }
    if (res.status === 404) return { ok: false, reason: "not-found" };
    return { ok: false, reason: "error" };
  } catch {
    return { ok: false, reason: "error" };
  }
});

const firstTextSnippet = (messages: any[]): string => {
  const firstText = messages?.find(
    (m) => m?.type === "text" && typeof m?.content === "string" && m.content.trim(),
  );
  const raw = typeof firstText?.content === "string" ? firstText.content : "";
  return raw.slice(0, 160) || "An AI conversation shared from RentPrompts.";
};

/**
 * The chat's own picture for the preview card: the first AI-GENERATED image. Photos the user
 * attached are deliberately never used — WhatsApp/Slack/Discord cache the unfurled image, so a
 * personal photo would stay visible in those chats even after the owner revokes the share.
 * Video/audio are skipped (og:image must be an image); text-only chats keep the brand banner.
 */
const firstShareImage = (messages: any[]): string | undefined => {
  const list = Array.isArray(messages) ? messages : [];
  for (const m of list) {
    if (m?.type !== "image") continue;
    const url = imageUrl(m?.contentUrls?.[0]) || imageUrl(m?.content);
    if (url) return url;
  }
  return undefined;
};

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const params = await props.params;
  const result: PublicShareFetch = await fetchShared(params.shareId);

  // Kept noindex unconditionally — these are private-by-link conversations, and
  // must never end up in a search index. OG/Twitter tags stay so WhatsApp/Slack/
  // Discord still render a preview card.
  const base: Metadata = {
    robots: { index: false, follow: false },
  };

  if (!result.ok) {
    return { ...base, title: "Shared chat unavailable" };
  }

  const title = result.chat.title
    ? `${result.chat.title} — Shared AI Chat`
    : "Shared AI Chat";
  const description = firstTextSnippet(result.chat.messages);
  const url = `${process.env.NEXT_PUBLIC_SERVER_URL}/generate/shared/${params.shareId}`;
  const image = firstShareImage(result.chat.messages) || FALLBACK_SHARE_IMAGE;

  return {
    ...base,
    title,
    description,
    alternates: { canonical: `/generate/shared/${params.shareId}` },
    openGraph: {
      title,
      description,
      url,
      siteName: "Rentprompt.com",
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function SharedChatPage(props: PageProps) {
  const params = await props.params;
  const result: PublicShareFetch = await fetchShared(params.shareId);

  if (result.ok === false) {
    // 404 for a link that never existed; a distinct, explanatory screen for one
    // that did but was turned off — telling someone "not found" when the owner
    // revoked it is needlessly confusing.
    if (result.reason === "not-found") notFound();
    return <SharedChatUnavailable reason={result.reason} />;
  }

  const shareUrl = `${process.env.NEXT_PUBLIC_SERVER_URL}/generate/shared/${params.shareId}`;

  return <SharedChatView chat={result.chat} shareUrl={shareUrl} />;
}
