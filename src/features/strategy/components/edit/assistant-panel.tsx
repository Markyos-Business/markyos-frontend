"use client";

import { useState } from "react";
import { AlertBanner, Avatar, Badge, Button, Icon, Section, TextareaField } from "@/components/ui";
import { useSession } from "@/contexts/AppContext";
import { API_ENABLED } from "@/lib/api/client";
import { errorText } from "@/lib/api/errorText";
import { roleOn } from "@/lib/data/access";
import { sourceName } from "@/lib/i18n/brand-sources";
import type { Workspace } from "@/types";
import { assistantCopy, fieldName } from "../../assistant-copy";
import { sendAssistantMessage, type AssistantReply, type AssistantTurn } from "../../api/assistant.api";
import type { StrategyTab } from "../../constants";

const MAX_MESSAGE = 2000;

type Entry = AssistantTurn & { sources?: AssistantReply["sources"]; proposal?: AssistantReply["proposal"] };

/**
 * The strategy assistant, under the open section: a conversation with Brand
 * Brain about this section, grounded in the brand's own strategy and
 * identity. Text it writes for a field goes to Drafts, never straight into
 * the strategy. The conversation is held here only, so it clears when the
 * section changes. Owners and editors, where the server is.
 */
export function AssistantPanel({ ws, section, isAr }: { ws: Workspace; section: StrategyTab; isAr: boolean }) {
  const c = assistantCopy(isAr);
  const lang = isAr ? "ar" : "en";
  const role = roleOn(ws, useSession());
  const [open, setOpen] = useState(false);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [allowance, setAllowance] = useState<AssistantReply["allowance"] | null>(null);

  if (!API_ENABLED || (role !== "owner" && role !== "editor" && role !== "studio")) return null;

  async function send() {
    const text = message.trim();
    if (!text) return;
    setBusy(true);
    setError(null);
    const history: AssistantTurn[] = entries.map(({ role: r, text: t }) => ({ role: r, text: t }));
    try {
      const result = await sendAssistantMessage(ws.id, { section, message: text, history, language: lang });
      setEntries([
        ...entries,
        { role: "user", text },
        { role: "assistant", text: result.reply, sources: result.sources, proposal: result.proposal },
      ]);
      setAllowance(result.allowance);
      setMessage("");
    } catch (err) {
      setError(errorText(err, lang));
    } finally {
      setBusy(false);
    }
  }

  const left =
    allowance?.enforced && allowance.limit !== null && allowance.left !== null ? c.left(allowance.left, allowance.limit) : null;

  return (
    <Section title={c.title} icon="robot">
      <div className="flex flex-col gap-space-6" data-strategy-assistant>
        <p className="text-body text-text-muted">{c.hint}</p>

        {!open ? (
          <div>
            <Button variant="secondary" size="sm" icon={<Icon name="robot" size={16} />} onClick={() => setOpen(true)}>
              {c.start}
            </Button>
          </div>
        ) : (
          <>
            {entries.length > 0 && (
              <ol className="flex flex-col gap-space-5" aria-live="polite">
                {entries.map((e, i) => (
                  <li
                    key={i}
                    data-turn={e.role}
                    className={`flex max-w-[85%] flex-col gap-space-3 rounded-card p-space-6 ${
                      e.role === "user" ? "self-end bg-accent-soft" : "self-start bg-surface-sunken"
                    }`}
                  >
                    {e.role === "user" ? (
                      <span className="text-caption text-text-muted">{c.you}</span>
                    ) : (
                      <span className="flex items-center gap-space-2 text-caption text-text-muted">
                        <Avatar variant="nabeeh" size={20} />
                        {c.assistant}
                      </span>
                    )}
                    <p dir="auto" className="whitespace-pre-line text-body text-text">{e.text}</p>
                    {e.sources && e.sources.length > 0 && (
                      <div className="flex flex-wrap items-center gap-space-3">
                        <span className="text-caption text-text-muted">{c.from}</span>
                        {e.sources.map((s) => (
                          <span key={s.id} title={s.quote}>
                            <Badge tone="neutral">{sourceName(s.id, isAr, s.label)}</Badge>
                          </span>
                        ))}
                      </div>
                    )}
                    {e.proposal && (
                      <div className="flex flex-col gap-space-3" data-assistant-proposal>
                        {/* Named, so the new text doesn't read as part of the reply (UX-D10). */}
                        <span className="text-caption font-medium text-text-muted">
                          {c.suggested(fieldName(isAr, e.proposal.field, e.proposal.language))}
                        </span>
                        <p dir="auto" className="whitespace-pre-line rounded-card bg-surface-card p-space-5 text-body text-text">
                          {e.proposal.text}
                        </p>
                        <div className="flex flex-wrap items-center gap-ctl-row">
                          <span className="text-caption text-text-muted">{c.savedTo(fieldName(isAr, e.proposal.field, e.proposal.language))}</span>
                          <Button variant="ghost" size="sm" href={`/w/${ws.slug}/drafts`} icon={<Icon name="inbox" size={16} />}>
                            {c.openDrafts}
                          </Button>
                        </div>
                      </div>
                    )}
                  </li>
                ))}
              </ol>
            )}

            <TextareaField
              label={c.message}
              dir="auto"
              rows={3}
              maxLength={MAX_MESSAGE}
              value={message}
              placeholder={c.placeholder}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) void send();
              }}
            />
            <div className="flex flex-wrap items-center gap-ctl-row">
              <Button variant="primary" size="sm" loading={busy} loadingText={c.thinking} disabled={!message.trim()} onClick={() => void send()}>
                {c.send}
              </Button>
              {entries.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={busy}
                  onClick={() => {
                    setEntries([]);
                    setError(null);
                  }}
                >
                  {c.startOver}
                </Button>
              )}
              {left && <span className="text-caption text-text-muted">{left}</span>}
            </div>
            {error && <AlertBanner tone="danger" message={error} />}
            <p className="text-caption text-text-muted">{c.privacy}</p>
          </>
        )}
      </div>
    </Section>
  );
}
