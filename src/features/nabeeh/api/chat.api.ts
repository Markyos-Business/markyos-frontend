import { api } from "@/lib/api/client";
import type { Allowance } from "@/features/briefs";
import type { NabeehPage } from "../page-key";

export type ChatSource = { id: string; label: string; quote: string };
export type ChatMessage = { id: string; role: "user" | "assistant"; text: string; sources: ChatSource[]; createdAt: string };
export type ChatSummary = { id: string; title: string; createdAt: string; updatedAt: string };
/** A file attached to the chat: only its text was sent, kept with the chat. */
export type ChatAttachment = { id: string; name: string; kind: "pdf" | "docx" | "md" | "txt"; chars: number; createdAt: string };
export type ChatThread = ChatSummary & { messages: ChatMessage[]; attachments: ChatAttachment[] };
/** `fillStrategy`: the person asked to put a file into Strategy; the panel offers to review it (14 Dec 2026). */
/** Text Nabeeh wrote for a Strategy field, waiting in Drafts (24 Dec 2026, replacing the section assistant). */
export type ChatProposal = { field: string; language: "en" | "ar"; text: string; draftId: string };
export type ChatSent = { chat: ChatSummary & { attachments: ChatAttachment[] }; message: ChatMessage; allowance: Allowance; fillStrategy?: boolean; proposal?: ChatProposal | null };
/** A file's name and the text read out of it in the browser. */
export type ChatFile = { name: string; text: string };
type SendBody = { message: string; language: "en" | "ar"; page?: NabeehPage | ""; attachments?: ChatFile[] };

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
