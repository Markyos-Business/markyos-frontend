import { api } from "@/lib/api/client";
import type { Allowance } from "@/features/briefs";
import type { NabeehPage } from "../page-key";

export type ChatSource = { id: string; label: string; quote: string };
export type ChatMessage = { id: string; role: "user" | "assistant"; text: string; sources: ChatSource[]; createdAt: string };
export type ChatSummary = { id: string; title: string; createdAt: string; updatedAt: string };
export type ChatThread = ChatSummary & { messages: ChatMessage[] };
export type ChatSent = { chat: ChatSummary; message: ChatMessage; allowance: Allowance };
type SendBody = { message: string; language: "en" | "ar"; page?: NabeehPage | "" };

const base = (brandId: string) => `/brands/${encodeURIComponent(brandId)}/ai/chats/`;

/**
 * Nabeeh chats (apps/ai/chat.py): the person's own, per brand, kept 90 days
 * after their last message. Each message sent uses one Nabeeh answer of the
 * month; reading and deleting use none.
 */
export const listChats = (brandId: string) => api<{ chats: ChatSummary[]; allowance: Allowance }>(base(brandId));

export const getChat = (brandId: string, chatId: string) => api<ChatThread>(`${base(brandId)}${encodeURIComponent(chatId)}/`);

export const deleteChat = (brandId: string, chatId: string) =>
  api<void>(`${base(brandId)}${encodeURIComponent(chatId)}/`, { method: "DELETE" });

/** Starts a chat (no `chatId`) or continues one. */
export const sendChatMessage = (brandId: string, chatId: string | null, body: SendBody) =>
  api<ChatSent>(chatId ? `${base(brandId)}${encodeURIComponent(chatId)}/messages/` : base(brandId), { method: "POST", body });
