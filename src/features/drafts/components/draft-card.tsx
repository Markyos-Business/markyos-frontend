"use client";

import { useState } from "react";
import { AppDate, Badge, Button } from "@/components/ui";
import type { Draft } from "@/types";
import { sourceName } from "@/lib/i18n/brand-sources";
import { formatRelative } from "@/lib/utils";
import { SOURCE_META, STATUS_LABEL, STATUS_TONE } from "../constants";
import { targetLabel } from "../hooks/use-drafts-page";
import { voiceDraftOf } from "../utils/voice-draft";
import { GROUP_LABEL, type StrategyProposal } from "@/features/strategy";
import { VoiceDraftBody } from "./voice-draft-body";

type DraftCardProps = {
  draft: Draft;
  isAr: boolean;
  onAccept: (d: Draft) => void;
  onReject: (d: Draft) => void;
  /** Where an accepted draft landed, e.g. its Strategy page. */
  strategyHref?: string;
};

/** One proposal: where it came from, what it says verbatim, and the decision. */
/** AI tools name themselves here, not in the server's English summary (UX-D1). */
const ORIGIN_NAME = {
  assistant: { en: "Strategy assistant", ar: "المساعد الاستراتيجي" },
  nabeeh: { en: "Nabeeh", ar: "نبيه" },
  voice: { en: "Voice draft", ar: "مسودة الصوت" },
  dev: { en: "Developer check", ar: "فحص المطوّر" },
} as const;

export function DraftCard({ draft: d, isAr, onAccept, onReject, strategyHref }: DraftCardProps) {
  // A decided draft is one line (Stitch c3); its text and reasoning open under it.
  const [open, setOpen] = useState(false);
  const decided = d.status !== "pending";
  const t = (en: string, ar: string) => (isAr ? ar : en);
  const status = STATUS_LABEL[d.status][isAr ? "ar" : "en"];
  const accept = d.targetType === "strategyImport" ? t("Review and add", "راجع وأضف") : t("Approve and add", "اعتماد وإضافة");
  const voice = voiceDraftOf(d);
  const p = d.provenance;
  const origin = p.origin && ORIGIN_NAME[p.origin];
  const summary = origin
    ? `${isAr ? origin.ar : origin.en} — ${targetLabel(d, isAr)}`
    : p.via === "ai_connector"
      ? `${t("AI Connector", "موصّل الذكاء الاصطناعي")}${p.requestedBy ? ` (${p.requestedBy})` : ""} — ${targetLabel(d, isAr)}`
      : p.summary;
  // Named from the ids when the server sent them; the model's id stays out of the card (UX-D2).
  const inputs = (p.sourceIds ? p.sourceIds.map((id) => sourceName(id, isAr)) : p.inputs) ?? [];
  return (
    <article className={`flex flex-col gap-space-6 rounded-card border border-hairline p-space-8 ${decided ? "bg-canvas" : "bg-surface-0"}`}>
      {decided ? (
        <div className="flex flex-wrap items-center justify-between gap-space-6">
          <div className="flex min-w-0 flex-col gap-space-1">
            <div className="flex flex-wrap items-center gap-space-3">
              <Badge tone={STATUS_TONE[d.status]}>{status}</Badge>
              <h2 className="text-h5 font-semibold text-text"><bdi>{targetLabel(d, isAr)}</bdi></h2>
            </div>
            {d.decidedAt && (
              <p className="text-body text-text-muted">
                {status} {t("by", "بواسطة")} <bdi>{d.decidedBy ?? t("someone", "شخص ما")}</bdi> {t("on", "في")} <AppDate value={new Date(d.decidedAt)} format="long" locale={isAr ? "ar-u-nu-latn" : "en-GB"} />
              </p>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-ctl-row">
            <Button variant="ghost" size="sm" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? t("Hide details", "إخفاء التفاصيل") : t("Details", "التفاصيل")}</Button>
            {d.status === "accepted" && strategyHref && <Button variant="secondary" size="sm" href={strategyHref}>{t("View in Strategy", "عرض في الاستراتيجية")}</Button>}
          </div>
        </div>
      ) : (
      <div className="flex flex-wrap items-center justify-between gap-space-3">
        <div className="flex flex-wrap items-center gap-space-3">
          <Badge tone={d.status === "pending" ? "indigo" : STATUS_TONE[d.status]}>{status}</Badge>
          <span className="rounded-control bg-surface-2 px-space-3 py-px text-caption font-semibold text-text-muted">
            {t("Source: ", "المصدر: ")}{isAr ? SOURCE_META[d.source].arLabel : SOURCE_META[d.source].label}
          </span>
          <h2 className="text-h5 font-semibold text-text"><bdi>{targetLabel(d, isAr)}</bdi></h2>
        </div>
        <span className="shrink-0 text-caption font-semibold text-text-faint">{formatRelative(d.createdAt)}</span>
      </div>
      )}

      {(!decided || open) && <>

      {/* The proposal, in the reviewer's hands verbatim. A draft
          summarised or trimmed is a draft nobody can judge. */}
      {voice ? (
        <VoiceDraftBody draft={d} voice={voice} isAr={isAr} />
      ) : d.targetType === "strategyImport" ? (
        <StrategyImportBody content={d.content} isAr={isAr} />
      ) : p.via === "ai_connector" && d.targetType === "strategyField" ? (
        <FieldChangeBody draft={d} isAr={isAr} />
      ) : (
        <p dir="auto" className="bidi-auto whitespace-pre-wrap rounded-control border border-line-strong p-space-6 text-body text-text">
          {d.content}
        </p>
      )}

      <div className="flex flex-col gap-space-1 text-caption text-text-faint">
        <span dir="auto" className="bidi-auto">
          {summary}
        </span>
        <span>
          {t("From", "من")} {p.requestedBy}
          {inputs.length > 0 && ` · ${inputs.join(isAr ? "، " : ", ")}`}
        </span>
      </div>
      </>}

      {/* The decision, at the card's foot (Stitch c3). */}
      {d.status === "pending" && (
        <div className="flex flex-wrap items-center justify-end gap-space-3 border-t border-hairline pt-space-6">
          <Button variant="secondary" size="sm" className="!text-danger" aria-label={t(`Reject: ${targetLabel(d, isAr)}`, `رفض: ${targetLabel(d, isAr)}`)} onClick={() => onReject(d)}>{t("Reject", "رفض")}</Button>
          <Button variant="primary" size="sm" aria-label={`${accept}: ${targetLabel(d, isAr)}`} onClick={() => void onAccept(d)}>{accept}</Button>
        </div>
      )}
    </article>
  );
}


/** An AI Connector's Strategy proposal: what it found, by section (14 Dec 2026). */
function StrategyImportBody({ content, isAr }: { content: string; isAr: boolean }) {
  let p: StrategyProposal | null = null;
  try {
    p = JSON.parse(content) as StrategyProposal;
  } catch {
    p = null;
  }
  if (!p) return null;
  const counts = (Object.keys(GROUP_LABEL) as (keyof typeof GROUP_LABEL)[])
    .map((g) => [g, g === "texts" ? Object.keys(p!.texts ?? {}).length : ((p as unknown as Record<string, unknown[]>)[g] ?? []).length] as const)
    .filter(([, n]) => n > 0);
  return (
    <div className="flex flex-col gap-space-2 text-body text-text-secondary">
      {p.fileName && <bdi dir="auto">{isAr ? `من ${p.fileName}` : `From ${p.fileName}`}</bdi>}
      <ul className="flex flex-wrap gap-space-2">
        {counts.map(([g, n]) => (
          <li key={g} className="rounded-md bg-surface-2 px-space-3 py-space-1 text-caption">
            {isAr ? GROUP_LABEL[g].ar : GROUP_LABEL[g].en}: {n}
          </li>
        ))}
      </ul>
    </div>
  );
}


/**
 * A change an AI tool proposed to one Strategy field (ticket 14 Dec 2026):
 * what the field said when it was proposed, the new text and the tool's
 * reason, so the reviewer sees the whole change before accepting it.
 */
function FieldChangeBody({ draft: d, isAr }: { draft: Draft; isAr: boolean }) {
  const t = (en: string, ar: string) => (isAr ? ar : en);
  const before = d.provenance.before ?? "";
  return (
    <div className="grid grid-cols-1 gap-space-6 md:grid-cols-2" data-field-change>
      <div className="flex flex-col gap-space-1 rounded-control border border-hairline bg-canvas p-space-6">
        <span className="text-caption text-text-muted">{t("Current text", "النص الحالي")}</span>
        <p dir="auto" className="bidi-auto whitespace-pre-wrap text-body text-text-muted">
          {before || t("Empty", "فارغ")}
        </p>
      </div>
      <div className="flex flex-col gap-space-1 rounded-control border border-line-strong p-space-6">
        <span className="text-caption text-text-muted">{t("Proposed draft", "مقترح المسودة")}</span>
        <p dir="auto" className="bidi-auto whitespace-pre-wrap text-body text-text">
          {d.content}
        </p>
      </div>
      {d.provenance.reason && (
        <p dir="auto" className="bidi-auto text-caption text-text-muted md:col-span-2">
          {t("Why: ", "السبب: ")}
          {d.provenance.reason}
        </p>
      )}
      {d.provenance.cancelled && <span className="text-caption text-text-muted md:col-span-2">{t("Withdrawn by the AI tool.", "سحبته أداة الذكاء الاصطناعي.")}</span>}
    </div>
  );
}
