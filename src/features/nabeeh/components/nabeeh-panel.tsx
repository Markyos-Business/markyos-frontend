"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ActionsDropdown, AlertBanner, Avatar, type NabeehState, Badge, Button, EmptyHint, Icon, RichText, Skeleton, TextareaField, UploadList, useDialog, useToast } from "@/components/ui";
import type { Allowance } from "@/features/briefs";
import { errorText } from "@/lib/api/errorText";
import { sourceName } from "@/lib/i18n/brand-sources";
import { formatRelative } from "@/lib/utils";
import { ImportStrategyModal } from "@/features/strategy";
import type { Workspace } from "@/types";
import { deleteChat, getChat, listChats, sendChatMessage, type ChatAttachment, type ChatMessage, type ChatSummary } from "../api/chat.api";
import { nabeehCopy, type NabeehCopy } from "../copy";
import { FILE_ACCEPT, MAX_FILES, readChatFile, type PendingFile } from "../files";
import { markdownToHtml } from "../markdown";
import { pageKey } from "../page-key";

const MAX_MESSAGE = 2000;
const STARTER_ICONS = {
  summary: "align-left",
  gaps: "search",
  tagline: "pen",
  page: "question-circle",
} as const;

type HistoryProps = Pick<Props, "workspace" | "isAr" | "onPick"> & {
  /** The chat open beside the list (the full page), marked in it. */
  activeId?: string | null;
};

type Props = {
  workspace: Workspace;
  isAr: boolean;
  view: "chat" | "history";
  chatId: string | null;
  /** A new chat got its id from the server. */
  onChat: (id: string) => void;
  /** Open a past chat, or start a new one with null. */
  onPick: (id: string | null) => void;
};

/** The Nabeeh panel's body: the open chat, or the list of past chats. */
export function NabeehPanel(props: Props) {
  return props.view === "history" ? <History {...props} /> : <Chat {...props} />;
}

/** One chat: its messages, the welcome and starters when new, and the input. */
export function Chat({ workspace, isAr, chatId, onChat, onPick }: Omit<Props, "view">) {
  const c = nabeehCopy(isAr, workspace.ownerAccountType === "company");
  const lang = isAr ? "ar" : "en";
  const page = pageKey(usePathname());
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(!!chatId);
  const [pending, setPending] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [allowance, setAllowance] = useState<Allowance | null>(null);
  // Files kept with the chat, and files chosen but not yet sent.
  const [kept, setKept] = useState<ChatAttachment[]>([]);
  // The reply that offers "Review and add to Strategy", and the dialog it opens.
  const [fillAfter, setFillAfter] = useState<string | null>(null);
  const [filling, setFilling] = useState<ChatAttachment | null>(null);
  const [files, setFiles] = useState<PendingFile[]>([]);
  const [reading, setReading] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  const current = useRef(chatId);
  const end = useRef<HTMLDivElement>(null);

  // A past chat opens with its messages; a new one starts empty.
  useEffect(() => {
    if (!chatId) return;
    let live = true;
    getChat(workspace.id, chatId)
      .then((thread) => {
        if (!live) return;
        setMessages(thread.messages);
        setKept(thread.attachments ?? []);
      })
      .catch((err) => {
        if (!live) return;
        // Deleted elsewhere or past its 90 days: start a new chat instead.
        if ((err as { status?: number })?.status === 404) onPick(null);
        else setError(errorText(err, lang));
      })
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
    // Only on opening: the chat's own id arrives later for a new chat.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
  }, [messages.length, pending]);

  async function attach(list: FileList | null) {
    const chosen = Array.from(list ?? []);
    if (!chosen.length) return;
    setError(null);
    if (kept.length + files.length + chosen.length > MAX_FILES) {
      setError(c.tooManyFiles);
      return;
    }
    setReading(true);
    const read = [];
    for (const file of chosen) read.push(await readChatFile(file, c));
    setReading(false);
    const failed = read.find((r) => "error" in r);
    if (failed && "error" in failed) setError(failed.error);
    const ok = read.flatMap((r) => ("file" in r ? [r.file] : []));
    setFiles((list) => [...list, ...ok.filter((f) => !list.some((x) => x.id === f.id))]);
  }

  async function send(text: string) {
    const body = text.trim();
    if (!body || pending) return;
    setPending(body);
    setMessage("");
    setError(null);
    try {
      const attachments = files.map(({ name, text }) => ({ name, text }));
      const sent = await sendChatMessage(workspace.id, current.current, { message: body, language: lang, page, ...(attachments.length ? { attachments } : {}) });
      setKept(sent.chat.attachments ?? []);
      setFiles([]);
      const mine: ChatMessage = { id: `mine-${sent.message.id}`, role: "user", text: body, sources: [], createdAt: sent.message.createdAt };
      setMessages((list) => [...list, mine, sent.message]);
      setFillAfter(sent.fillStrategy && sent.chat.attachments?.length ? sent.message.id : null);
      setAllowance(sent.allowance);
      if (!current.current) {
        current.current = sent.chat.id;
        onChat(sent.chat.id);
      }
    } catch (err) {
      setError(errorText(err, lang));
      // Nothing was saved: the message comes back to the field to try again,
      // and the chosen files stay chosen.
      setMessage(body);
    } finally {
      setPending(null);
    }
  }

  const left = allowance?.enforced && allowance.limit !== null && allowance.left !== null ? (allowance.trial ? c.trialLeft : c.left)(allowance.left, allowance.limit) : null;
  const empty = !loading && messages.length === 0 && !pending;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-space-6" data-nabeeh-chat>
      <div className="flex min-h-0 flex-1 flex-col gap-space-5 overflow-y-auto">
        {loading && <Skeleton className="h-ctl-lg w-full" />}
        {empty && <Welcome c={c} brand={workspace.name} onStart={(prompt) => void send(prompt)} hasPage={!!page} listening={!!message.trim()} />}
        {(messages.length > 0 || pending) && (
          <ol className="flex flex-col gap-space-5" aria-live="polite" aria-busy={!!pending}>
            {messages.map((m, i) => (
              <Fragment key={m.id}>
                <Turn m={m} c={c} isAr={isAr} live={!pending && i === messages.length - 1} typing={!!message.trim()} />
                {m.id === fillAfter && kept.length > 0 && (
                  <li className="flex flex-col gap-space-2 self-start" data-nabeeh-fill-strategy>
                    <Button variant="secondary" size="sm" icon="file-import" onClick={() => setFilling(kept[kept.length - 1])}>
                      {c.fillStrategy}
                    </Button>
                    <span className="text-caption text-text-muted">{c.fillStrategyHint(kept[kept.length - 1].name)}</span>
                  </li>
                )}
              </Fragment>
            ))}
            {pending && (
              <>
                <Turn m={{ id: "pending", role: "user", text: pending, sources: [], createdAt: "" }} c={c} isAr={isAr} />
                <li className="flex items-center gap-space-3 self-start text-caption text-text-muted" data-nabeeh-thinking>
                  <Avatar variant="nabeeh" size={28} state="thinking" />
                  {c.thinking}
                </li>
              </>
            )}
          </ol>
        )}
        <div ref={end} />
      </div>

      <div className="flex flex-col gap-space-3">
        {error && <AlertBanner tone="danger" message={error} />}
        {kept.length > 0 && (
          <div className="flex flex-wrap items-center gap-space-3" data-nabeeh-kept-files>
            <Icon name="file-alt" size={16} className="text-text-muted" />
            <span className="text-caption text-text-muted">{c.chatFiles}</span>
            {kept.map((f) => (
              <Badge key={f.id} tone="neutral">
                <bdi dir="auto">{f.name}</bdi>
              </Badge>
            ))}
            {/* Always here, whatever Nabeeh replied (ticket 15 Dec 2026). */}
            <ActionsDropdown
              size="sm"
              label={c.fillStrategy}
              items={kept.map((f) => ({ label: c.fillStrategyFrom(f.name), icon: "file-import", onSelect: () => setFilling(f) }))}
            />
          </div>
        )}
        <UploadList
          label={c.toSend}
          doneText={c.ready}
          items={files.map((f) => ({ id: f.id, name: f.name, size: f.size, status: "done" as const }))}
          onRemove={(id) => setFiles((list) => list.filter((f) => f.id !== id))}
        />
        <TextareaField
          label={c.message}
          dir="auto"
          rows={2}
          maxRows={6}
          maxLength={MAX_MESSAGE}
          value={message}
          placeholder={c.placeholder}
          autoFocus
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => {
            // Enter sends; Shift+Enter adds a line, and so does Enter while an
            // input method is still composing a word.
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              void send(message);
            }
          }}
          data-nabeeh-input
        />
        <div className="flex flex-wrap items-center gap-ctl-row">
          <Button variant="primary" size="sm" loading={!!pending} loadingText={c.thinking} disabled={!message.trim()} onClick={() => void send(message)}>
            {c.send}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            icon={<Icon name="file-alt" size={16} />}
            loading={reading}
            loadingText={c.reading}
            disabled={!!pending || kept.length + files.length >= MAX_FILES}
            onClick={() => picker.current?.click()}
            data-nabeeh-attach
          >
            {c.attach}
          </Button>
          <input
            ref={picker}
            type="file"
            multiple
            accept={FILE_ACCEPT}
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={(e) => {
              void attach(e.target.files);
              e.target.value = "";
            }}
            data-nabeeh-file-input
          />
          <span className="text-caption text-text-muted">{left ?? c.keys}</span>
        </div>
        <p className="text-caption text-text-muted">
          {c.filesNote} {c.privacy}
        </p>
      </div>
      {filling && (
        <ImportStrategyModal ws={workspace} onClose={() => setFilling(null)} source={{ kind: "attachment", attachmentId: filling.id, fileName: filling.name }} />
      )}
    </div>
  );
}

function Welcome({ c, brand, onStart, hasPage, listening }: { c: NabeehCopy; brand: string; onStart: (prompt: string) => void; hasPage: boolean; listening: boolean }) {
  return (
    <div className="flex flex-col gap-space-6 py-space-6" data-nabeeh-welcome>
      <Avatar variant="nabeeh" size={96} appear state={listening ? "listening" : "resting"} />
      <div className="flex flex-col gap-space-3">
        <h3 className="text-h4 font-medium text-text">
          <bdi>{c.greeting(brand)}</bdi>
        </h3>
        <p className="text-body text-text-muted">{c.intro}</p>
      </div>
      <ul className="flex flex-col gap-space-3">
        {c.starters
          .filter((s) => s.key !== "page" || hasPage)
          .map((s) => (
            <li key={s.key}>
              <Button
                variant="ghost"
                size="sm"
                block
                className="justify-start"
                icon={<Icon name={STARTER_ICONS[s.key]} size={16} />}
                onClick={() => onStart(s.prompt)}
                data-nabeeh-starter={s.key}
              >
                {s.label}
              </Button>
            </li>
          ))}
      </ul>
    </div>
  );
}

/**
 * Nabeeh's face beside the newest reply is live: it listens while the person
 * types and raises a brow when the reply ends with a question. Faces beside
 * older replies are held still.
 */
function faceState(text: string, live: boolean, typing: boolean): NabeehState {
  if (!live) return "resting";
  if (typing) return "listening";
  return /[?؟]\s*$/.test(text) ? "asking" : "resting";
}

function Turn({ m, c, isAr, live = false, typing = false }: { m: ChatMessage; c: NabeehCopy; isAr: boolean; live?: boolean; typing?: boolean }) {
  const mine = m.role === "user";
  return (
    <li
      data-turn={m.role}
      className={`flex max-w-[90%] flex-col gap-space-3 rounded-card p-space-5 ${mine ? "self-end bg-accent-soft" : "self-start bg-surface-sunken"}`}
    >
      {mine ? (
        <span className="sr-only">{c.you}</span>
      ) : (
        <span className="flex items-center gap-space-2 text-caption text-text-muted">
          <Avatar variant="nabeeh" size={28} state={faceState(m.text, live, typing)} still={!live} />
          {c.nabeeh}
        </span>
      )}
      {mine ? (
        <p dir="auto" className="whitespace-pre-line text-body text-text">
          {m.text}
        </p>
      ) : (
        // Nabeeh writes simple Markdown (headings, lists, bold): shown with
        // the kit's rich-text typography, sanitized twice (markdown.ts).
        <RichText value={markdownToHtml(m.text)} className="text-body text-text" />
      )}
      {m.sources.length > 0 && (
        <div className="flex flex-wrap items-center gap-space-3" data-nabeeh-sources>
          <span className="text-caption text-text-muted">{c.from}</span>
          {m.sources.map((s) => (
            <span key={s.id} title={s.quote}>
              <Badge tone="neutral">{sourceName(s.id, isAr, s.label)}</Badge>
            </span>
          ))}
        </div>
      )}
    </li>
  );
}

/** The person's past chats on this brand: open one, or delete it. */
export function History({ workspace, isAr, onPick, activeId }: HistoryProps) {
  const c = nabeehCopy(isAr);
  const lang = isAr ? "ar" : "en";
  const { confirm } = useDialog();
  const { showToast } = useToast();
  const [chats, setChats] = useState<ChatSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    listChats(workspace.id)
      .then((r) => live && setChats(r.chats))
      .catch((err) => live && setError(errorText(err, lang)));
    return () => {
      live = false;
    };
  }, [workspace.id, lang]);

  async function remove(chat: ChatSummary) {
    const ok = await confirm({ title: c.removeTitle, body: c.removeBody, confirmLabel: c.remove, tone: "danger", isAr });
    if (!ok) return;
    try {
      await deleteChat(workspace.id, chat.id);
      setChats((list) => list?.filter((x) => x.id !== chat.id) ?? null);
      showToast(c.removed, "success");
    } catch (err) {
      showToast(errorText(err, lang), "danger");
    }
  }

  if (error) return <AlertBanner tone="danger" message={error} />;
  if (!chats) return <Skeleton className="h-ctl-lg w-full" />;
  if (chats.length === 0) return <EmptyHint>{c.noChats}</EmptyHint>;
  return (
    <ul className="flex flex-col gap-space-3" data-nabeeh-history>
      {chats.map((chat) => {
        const title = chat.title || c.untitled;
        return (
          <li
            key={chat.id}
            aria-current={chat.id === activeId ? "true" : undefined}
            className={`relative flex items-center gap-space-4 rounded-card p-space-5 ${chat.id === activeId ? "bg-accent-soft" : "bg-surface-sunken"}`}
            data-nabeeh-chat-row
          >
            <Icon name="history" size={18} className="shrink-0 text-text-muted" />
            <div className="flex min-w-0 flex-1 flex-col gap-space-1">
              {/* The title opens the chat and stretches over the row. */}
              <button /* button-audit-ignore: a row's title link, stretched over the row */
                type="button"
                onClick={() => onPick(chat.id)}
                className="truncate text-start text-body font-medium text-text after:absolute after:inset-0 after:content-['']"
              >
                <bdi dir="auto">{title}</bdi>
              </button>
              <span className="text-caption text-text-muted">{formatRelative(Date.parse(chat.updatedAt), undefined, lang)}</span>
            </div>
            <div className="relative">
              <ActionsDropdown
                iconOnly
                size="sm"
                label={c.chatActions(title)}
                items={[{ label: c.remove, icon: "trash", tone: "danger", onSelect: () => void remove(chat) }]}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
