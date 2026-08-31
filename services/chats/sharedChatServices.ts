import { Message } from "./multiGenChatServices";

const API_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL;

/**
 * A shared chat is an immutable SNAPSHOT taken at share time — not a live view of
 * the source conversation. Messages the owner adds afterwards are not reachable
 * through an existing link; the owner must explicitly refresh the share.
 */
export interface PublicSharedChat {
  title: string;
  messages: Message[];
  createdAt: string;
}

export interface ShareStatus {
  shared: boolean;
  shareId?: string;
  url?: string;
  sharedMessageCount?: number;
  /** True when the live chat has moved past the snapshot — UI can offer "update link". */
  hasNewerMessages?: boolean;
  viewCount?: number;
  createdAt?: string;
}

export interface CreateShareResult {
  shareId: string;
  url: string;
  alreadyShared: boolean;
  messageCount: number;
  createdAt?: string;
}

/** Distinguishes 404 (bad link) from 410 (revoked/expired) for the public page. */
export type PublicShareFetch =
  | { ok: true; chat: PublicSharedChat }
  | { ok: false; reason: "not-found" | "revoked" | "expired" | "error" };

export const getPublicSharedChat = async (
  shareId: string,
): Promise<PublicShareFetch> => {
  try {
    const res = await fetch(
      `${API_URL}/api/shared-chats/public/${encodeURIComponent(shareId)}`,
      { method: "GET", cache: "no-store" },
    );

    if (res.ok) {
      return { ok: true, chat: (await res.json()) as PublicSharedChat };
    }
    if (res.status === 410) {
      const body = await res.json().catch(() => ({}));
      return {
        ok: false,
        reason: body?.error === "expired" ? "expired" : "revoked",
      };
    }
    if (res.status === 404) return { ok: false, reason: "not-found" };
    return { ok: false, reason: "error" };
  } catch (error) {
    console.error("Error fetching shared chat:", error);
    return { ok: false, reason: "error" };
  }
};

export const createChatShare = async (
  chatId: string,
): Promise<CreateShareResult> => {
  const res = await fetch(`${API_URL}/api/shared-chats/create`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chatId }),
    cache: "no-store",
    credentials: "include",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error || "Failed to create share link");
  }
  return (await res.json()) as CreateShareResult;
};

/** Re-snapshot an existing share against the chat's current messages (same URL). */
export const refreshChatShare = async (
  shareId: string,
): Promise<CreateShareResult> => {
  const res = await fetch(
    `${API_URL}/api/shared-chats/refresh/${encodeURIComponent(shareId)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      credentials: "include",
    },
  );
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error || "Failed to update share link");
  }
  return (await res.json()) as CreateShareResult;
};

export const getChatShareStatus = async (
  chatId: string,
): Promise<ShareStatus> => {
  try {
    const res = await fetch(
      `${API_URL}/api/shared-chats/status/${encodeURIComponent(chatId)}`,
      { method: "GET", cache: "no-store", credentials: "include" },
    );
    if (!res.ok) return { shared: false };
    return (await res.json()) as ShareStatus;
  } catch (error) {
    console.error("Error fetching share status:", error);
    return { shared: false };
  }
};

export const revokeChatShare = async (shareId: string): Promise<boolean> => {
  try {
    const res = await fetch(
      `${API_URL}/api/shared-chats/revoke/${encodeURIComponent(shareId)}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        credentials: "include",
      },
    );
    return res.ok;
  } catch (error) {
    console.error("Error revoking share:", error);
    return false;
  }
};
