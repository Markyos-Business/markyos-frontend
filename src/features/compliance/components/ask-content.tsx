"use client";

import { demoTriesLeft } from "@/lib/data/demo";
import { useState } from "react";
import { ActionsDropdown, AlertBanner, Avatar, Badge, Button, EmptyHint, formatDayMonth, FormDialog, PageHeader, SurfaceCard, TextareaField, useDialog, useToast } from "@/components/ui";
import { useAppActions, useSession } from "@/contexts/AppContext";
import { useRequest } from "@/hooks/useRequest";
import { api } from "@/lib/api/client";
import { errorText } from "@/lib/api/errorText";
import { roleOn } from "@/lib/data/access";
import { sourceName } from "@/lib/i18n/brand-sources";
import type { Workspace } from "@/types";
import { askCopy } from "../ask-copy";

const MAX_QUESTION = 500;

type Source = { id: string; label: string; quote: string };
type AskAnswer = {
  found: boolean;
  points: { text: string; sources: Source[] }[];
  gapId: string | null;
  allowance?: { limit: number | null; left: number | null; enforced: boolean; demo?: boolean };
};
type Gap = { id: string; question: string; askedBy: string | null; askedAt: string };

/**
 * Ask the Brand (Brand Brain): a question about the brand, answered only from
 * what it has written down, each point with its sources. When the brand has
 * no answer the server adds the question to the gaps list, which owners and
 * editors see below and close once the brand writes the answer down. Nothing
 * of the answer is saved.
 */
export function AskContent({ ws }: { ws: Workspace }) {
  const { uiLang } = useAppActions();
  const isAr = uiLang(ws) === "ar";
  const lang = isAr ? "ar" : "en";
  const c = askCopy(isAr);
  const role = roleOn(ws, useSession());
  const keeps = role === "owner" || role === "editor" || role === "studio";
  const { confirm } = useDialog();
  const { showToast } = useToast();
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [answer, setAnswer] = useState<AskAnswer | null>(null);
  const [error, setError] = useState<string | null>(null);
  const brand = `/brands/${encodeURIComponent(ws.id)}/ai/ask`;
  // Owners and editors keep the list; nobody else asks the server for it.
  const gapsRequest = useRequest(async () => (keeps ? (await api<{ gaps: Gap[] }>(`${brand}/gaps/`)).gaps : []), `${ws.id}:${keeps}`);
  const gaps = gapsRequest.data;

  async function send() {
    setBusy(true);
    setError(null);
    try {
      const result = await api<AskAnswer>(`${brand}/`, { method: "POST", body: { question, language: lang } });
      setAnswer(result);
      if (!result.found) gapsRequest.reload();
    } catch (err) {
      setError(errorText(err, lang));
    } finally {
      setBusy(false);
    }
  }

  const [answering, setAnswering] = useState<Gap | null>(null);
  const [answerText, setAnswerText] = useState("");

  async function saveAnswer() {
    if (!answering) return;
    if (!answerText.trim()) return c.answerEmpty;
    try {
      await api(`${brand}/gaps/${answering.id}/answer/`, { method: "POST", body: { answer: answerText.trim() } });
    } catch (err) {
      return errorText(err, lang);
    }
    setAnswering(null);
    setAnswerText("");
    gapsRequest.reload();
    showToast(c.answered, "success");
  }

  async function remove(gap: Gap) {
    const ok = await confirm({ title: c.deleteTitle(gap.question), body: c.deleteBody, confirmLabel: c.deleteGap, tone: "danger" });
    if (!ok) return;
    try {
      await api(`${brand}/gaps/${gap.id}/`, { method: "DELETE" });
      gapsRequest.reload();
      showToast(c.deleted, "success");
    } catch (err) {
      showToast(errorText(err, lang), "danger");
    }
  }

  async function resolve(gap: Gap) {
    try {
      await api(`${brand}/gaps/${gap.id}/resolve/`, { method: "POST" });
      gapsRequest.reload();
      showToast(c.marked, "success");
    } catch (err) {
      showToast(errorText(err, lang), "danger");
    }
  }

  const allowance = answer?.allowance;
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-space-8 overflow-auto mk-column-wide pb-24 pt-space-8" data-ask>
      <PageHeader title={c.title} description={c.description} />

      {/* Asking edits nothing of the brand, so viewers type here too. */}
      <SurfaceCard className="flex flex-col gap-field-stack" data-viewer-input>
        <TextareaField
          label={c.question}
          hint={c.hint}
          dir="auto"
          rows={3}
          maxLength={MAX_QUESTION}
          value={question}
          placeholder={c.placeholder}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <div className="flex flex-wrap items-center gap-ctl-row">
          <Button variant="primary" loading={busy} disabled={!question.trim()} onClick={() => void send()}>
            {c.ask}
          </Button>
          {allowance?.enforced && allowance.limit !== null && allowance.left !== null && (
            <span className="text-caption text-text-muted">{demoTriesLeft(allowance, lang === "ar") ?? c.left(allowance.left, allowance.limit)}</span>
          )}
        </div>
        {error && <AlertBanner tone="danger" message={error} />}
      </SurfaceCard>

      {answer && !answer.found && <AlertBanner tone="info" title={c.notFound} message={answer.gapId ? c.notFoundBody : c.notFoundNoGap} />}

      {answer?.found && (
        <SurfaceCard className="flex flex-col gap-space-6" data-ask-answer>
          <h3 className="flex items-center gap-space-3 text-h5 font-bold text-text">
            <Avatar variant="nabeeh" size={24} />
            {c.answer}
          </h3>
          <ul className="flex flex-col gap-space-5">
            {answer.points.map((point, i) => (
              <li key={i} className="flex flex-col gap-space-3">
                <p dir="auto" className="text-body text-text">{point.text}</p>
                <div className="flex flex-wrap items-center gap-space-3">
                  <span className="text-caption text-text-muted">{c.from}</span>
                  {point.sources.map((s) => (
                    <span key={s.id} title={s.quote}>
                      <Badge tone="neutral">{sourceName(s.id, isAr, s.label)}</Badge>
                    </span>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </SurfaceCard>
      )}

      {keeps && (
        <SurfaceCard className="flex flex-col gap-space-6" data-ask-gaps>
          <div className="flex flex-col gap-space-2">
            <h3 className="text-h5 font-bold text-text">{c.gaps}</h3>
            <p className="text-body text-text-muted">{c.gapsHint}</p>
          </div>
          {gaps && gaps.length === 0 && <EmptyHint>{c.noGaps}</EmptyHint>}
          {gaps && gaps.length > 0 && (
            <ul className="flex flex-col gap-space-3">
              {gaps.map((gap) => (
                <li key={gap.id} className="flex items-center gap-space-5 rounded-card bg-surface-sunken p-space-6" data-ask-gap>
                  <div className="flex min-w-0 flex-1 flex-col gap-space-1">
                    <bdi dir="auto" className="text-body font-semibold text-text">{gap.question}</bdi>
                    <span className="text-caption text-text-muted">
                      {gap.askedBy ? c.askedBy(gap.askedBy, formatDayMonth(new Date(gap.askedAt), lang, true)) : formatDayMonth(new Date(gap.askedAt), lang, true)}
                    </span>
                  </div>
                  <ActionsDropdown
                    iconOnly
                    size="sm"
                    label={c.gapActions(gap.question)}
                    items={[
                      { label: c.writeAnswer, icon: "pen", onSelect: () => { setAnswerText(""); setAnswering(gap); } },
                      { label: c.markAnswered, icon: "check", tone: "success", onSelect: () => void resolve(gap) },
                      { label: c.deleteGap, icon: "trash", tone: "danger", onSelect: () => void remove(gap) },
                    ]}
                  />
                </li>
              ))}
            </ul>
          )}
        </SurfaceCard>
      )}

      {answering && (
        <FormDialog open title={c.answerTitle} description={answering.question} onClose={() => setAnswering(null)} submitLabel={c.answerSave} onSubmit={saveAnswer}>
          <TextareaField label={c.answerLabel} hint={c.answerHint} dir="auto" value={answerText} onChange={(e) => setAnswerText(e.target.value)} rows={5} autoFocus />
        </FormDialog>
      )}

      <p className="max-w-prose text-caption text-text-muted">{c.privacy}</p>
    </div>
  );
}
