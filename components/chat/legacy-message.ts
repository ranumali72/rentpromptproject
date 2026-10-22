/**
 * Chat message shape of the pre-v5 AI SDK (`Message` from "ai"), which these
 * legacy chat components are written against.
 */
export type Message = {
  id: string;
  createdAt?: Date;
  content: string;
  role: "system" | "user" | "assistant" | "function" | "data" | "tool";
};
