import type { Metadata } from "next";

// The chat page is a client component, so its metadata lives in this layout.
// Query variants (?chatId=…) are individual saved chats, not separate pages:
// they all canonicalise to the bare /generate/ai-chat URL.
const title = "AI Chat: Chat with Multiple AI Models";
const description =
  "Chat across multiple hosted AI models in one place on RentPrompts, without installing anything or supplying your own API key.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/generate/ai-chat" },
  openGraph: {
    title,
    description,
    url: "/generate/ai-chat",
    siteName: "RentPrompts",
    type: "website",
  },
  twitter: { card: "summary_large_image", title, description },
};

export default function AiChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
