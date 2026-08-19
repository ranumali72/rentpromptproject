import { cache } from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import SharedChatView from "@/components/generate/SharedChatView";
import type { PublicMultiGenChat } from "@/services/chats/multiGenChatServices";

interface PageProps {
  params: { id: string };
}

const FALLBACK_SHARE_IMAGE =
  "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.webp";

// Wrapped in cache() so generateMetadata + the page body share ONE network
// request instead of two — this endpoint has no cookie dependency (it's the
// public, no-auth share route), so it's safe to reuse verbatim.
const fetchSharedChat = cache(async (id: string): Promise<PublicMultiGenChat | null> => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/multigen-chats/public/${id}`,
    { cache: "no-store" },
  );
  if (!res.ok) return null;
  return res.json();
});

const firstTextSnippet = (chat: PublicMultiGenChat): string => {
  const firstText = chat.messages?.find(
    (m) => m.type === "text" && typeof m.content === "string" && m.content.trim(),
  );
  const raw = typeof firstText?.content === "string" ? firstText.content : "";
  return raw.slice(0, 160) || "An AI conversation shared from RentPrompts.";
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const chat = await fetchSharedChat(params.id);
  if (!chat) {
    return { title: "Chat not found — RentPrompts" };
  }

  const title = chat.title ? `${chat.title} — RentPrompts AI Chat` : "Shared AI Chat — RentPrompts";
  const description = firstTextSnippet(chat);
  const url = `${process.env.NEXT_PUBLIC_SERVER_URL}/generate/ai-chat/share/${params.id}`;

  return {
    title,
    description,
    alternates: { canonical: `/generate/ai-chat/share/${params.id}` },
    openGraph: {
      title,
      description,
      url,
      siteName: "Rentprompt.com",
      images: [FALLBACK_SHARE_IMAGE],
    },
    twitter: {
      title,
      description,
      images: [FALLBACK_SHARE_IMAGE],
    },
    robots: { index: false, follow: true },
  };
}

export default async function SharedChatPage({ params }: PageProps) {
  const chat = await fetchSharedChat(params.id);
  if (!chat) {
    notFound();
  }

  const shareUrl = `${process.env.NEXT_PUBLIC_SERVER_URL}/generate/ai-chat/share/${params.id}`;

  return <SharedChatView chat={chat} shareUrl={shareUrl} />;
}
