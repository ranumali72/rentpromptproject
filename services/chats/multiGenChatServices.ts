import { GenerationType } from "@/components/generate/MultiGenChatbot";

const API_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL;

export interface Message {
  role: "user" | "assistant" | "system";
  content: any; // string for text, but keeping flexible
  // Every image URL for a multi-output image message — see MultiGenChatbot's
  // Message interface for the full explanation. Optional, additive.
  contentUrls?: string[];
  type: GenerationType;
  modelName?: string;
  timestamp: number;
  attachments?: {
    url: string;
    type: string;
    name?: string;
  }[];
}

export interface MultiGenChat {
  id: string;
  title?: string;
  user: string | { id: string }; // ID or populated user
  model?: string;
  messages: Message[];
  isPinned?: boolean;
  isPublic?: boolean;
  createdAt: string;
  updatedAt: string;
}

// Sanitized shape returned by the public (no-auth) share endpoint — no `user` field.
export interface PublicMultiGenChat {
  id: string;
  title?: string;
  model?: string;
  source?: string;
  messages: Message[];
  createdAt: string;
  updatedAt: string;
}

interface CreateChatPayload {
  title?: string;
  model?: string;
  messages: Message[];
  isPinned?: boolean;
}

interface UpdateChatPayload {
  messages?: Message[]; // We typically append, but payload replaces array. Frontend must send full array.
  title?: string;
  isPinned?: boolean;
  isPublic?: boolean;
}

export const getMultiGenChats = async (
  userId?: string,
  limit = 50,
  source?: "multigen-chatbot" | "image-arena",
) => {
  try {
    // Use secure endpoint that returns sanitized data
    let query = `?page=1&limit=${limit}`;

    // Add source filter if provided
    if (source) {
      query += `&source=${source}`;
    }

    const res = await fetch(
      `${API_URL}/api/multigen-chats/secure/list${query}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        cache: "no-store",
        credentials: "include",
      },
    );

    if (!res.ok) throw new Error("Failed to fetch chats");
    const data = await res.json();
    return data as {
      docs: MultiGenChat[];
      totalDocs: number;
      hasNextPage: boolean;
      nextPage: number;
    };
  } catch (error) {
    console.error("Error fetching chats:", error);
    return { docs: [], totalDocs: 0, hasNextPage: false, nextPage: null };
  }
};

export const getMultiGenChatById = async (id: string) => {
  try {
    // Use secure endpoint that returns sanitized data (no user object)
    const res = await fetch(`${API_URL}/api/multigen-chats/secure/${id}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
      credentials: "include",
    });
    if (!res.ok) throw new Error("Chat not found");
    return (await res.json()) as MultiGenChat;
  } catch (error) {
    console.error("Error fetching chat:", error);
    return null;
  }
};

// Fetch a publicly shared chat — no auth/cookies needed, works for signed-out visitors.
export const getPublicMultiGenChat = async (id: string) => {
  try {
    const res = await fetch(`${API_URL}/api/multigen-chats/public/${id}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as PublicMultiGenChat;
  } catch (error) {
    console.error("Error fetching public chat:", error);
    return null;
  }
};

export const createMultiGenChat = async (payload: CreateChatPayload) => {
  try {
    // Use secure endpoint that returns minimal response
    const res = await fetch(`${API_URL}/api/multigen-chats/secure/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
      credentials: "include",
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to create chat");
    }

    const data = await res.json();
    // Returns { success: true, message: '...', id: '...' }
    return data;
  } catch (error) {
    console.error("Error creating chat:", error);
    throw error;
  }
};

export const updateMultiGenChat = async (
  id: string,
  payload: UpdateChatPayload,
) => {
  try {
    // Use secure endpoint that returns minimal response
    const res = await fetch(`${API_URL}/api/multigen-chats/secure/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
      credentials: "include",
    });

    if (!res.ok) throw new Error("Failed to update chat");
    const data = await res.json();
    // Returns { success: true, message: '...' }
    return data;
  } catch (error) {
    console.error("Error updating chat:", error);
    throw error;
  }
};

export const deleteMultiGenChat = async (id: string) => {
  try {
    const res = await fetch(`${API_URL}/api/multigen-chats/secure/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
      credentials: "include",
    });

    if (!res.ok) throw new Error("Failed to delete chat");
    return await res.json();
  } catch (error) {
    console.error("Error deleting chat:", error);
    throw error;
  }
};
