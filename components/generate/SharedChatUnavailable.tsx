import Link from "next/link";
import { LinkIcon, Sparkles } from "lucide-react";

/** Rendered for a 410 — the link was real, but the owner turned it off (or it aged out). */
export default function SharedChatUnavailable({
  reason,
}: {
  reason: "revoked" | "expired" | "error";
}) {
  const copy = {
    revoked: {
      title: "This link was turned off",
      body: "The person who shared this conversation has revoked the link. Ask them for a new one if you still need access.",
    },
    expired: {
      title: "This link has expired",
      body: "This shared conversation is no longer available. Ask whoever shared it for an up-to-date link.",
    },
    error: {
      title: "Couldn't load this conversation",
      body: "Something went wrong on our side. Please try again in a moment.",
    },
  }[reason];

  return (
    <div className="fixed inset-x-0 bottom-0 top-[4rem] z-40 bg-background flex items-center justify-center px-6">
      <div className="max-w-sm text-center">
        <div className="w-14 h-14 rounded-2xl bg-secondary/60 border border-border/50 flex items-center justify-center mx-auto mb-5">
          <LinkIcon className="w-6 h-6 text-muted-foreground" />
        </div>
        <h1 className="text-lg font-semibold text-foreground">{copy.title}</h1>
        <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
          {copy.body}
        </p>
        <Link
          href="/generate"
          className="inline-flex items-center gap-1.5 mt-6 rounded-full bg-primary text-primary-foreground px-5 py-2.5 text-sm font-semibold shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Start your own chat
        </Link>
      </div>
    </div>
  );
}
