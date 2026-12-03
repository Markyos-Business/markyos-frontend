"use client";

import { ActionsDropdown, Badge, Icon } from "@/components/ui";
import type { Draft } from "@/types";
import { sourceName } from "@/lib/i18n/brand-sources";
import { formatRelative } from "@/lib/utils";
import { SOURCE_META, STATUS_LABEL, STATUS_TONE } from "../constants";
import { targetLabel } from "../hooks/use-drafts-page";
import { voiceDraftOf } from "../utils/voice-draft";
import { VoiceDraftBody } from "./voice-draft-body";

type DraftCardProps = {
  draft: Draft;
  isAr: boolean;
  onAccept: (d: Draft) => void;
  onReject: (d: Draft) => void;
};

/** One proposal: where it came from, what it says verbatim, and the decision. */
/** AI tools name themselves here, not in the server's English summary (UX-D1). */
const ORIGIN_NAME = {
  assistant: { en: "Strategy assistant", ar: "المساعد الاستراتيجي" },
  voice: { en: "Voice draft", ar: "مسودة الصوت" },
  dev: { en: "Developer check", ar: "فحص المطوّر" },
} as const;

export function DraftCard({ draft: d, isAr, onAccept, onReject }: DraftCardProps) {
  const t = (en: string, ar: string) => (isAr ? ar : en);
  const status = STATUS_LABEL[d.status][isAr ? "ar" : "en"];
  const voice = voiceDraftOf(d);
  const p = d.provenance;
  const origin = p.origin && ORIGIN_NAME[p.origin];
  const summary = origin ? `${isAr ? origin.ar : origin.en} — ${targetLabel(d, isAr)}` : p.summary;
  // Named from the ids when the server sent them; the model's id stays out of the card (UX-D2).
  const inputs = p.sourceIds ? p.sourceIds.map((id) => sourceName(id, isAr)) : p.inputs;
  return (
    <article className="mk-surface flex flex-col gap-3 rounded-card bg-surface-1 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1.5 rounded-sm bg-surface-3 px-2 py-[3px] text-caption font-semibold text-text-secondary">
            <Icon name={SOURCE_META[d.source].icon} size={10} />
            {isAr ? SOURCE_META[d.source].arLabel : SOURCE_META[d.source].label}
          </span>
          <span className="text-[13px] font-semibold">{targetLabel(d, isAr)}</span>
          {d.status !== "pending" && <Badge tone={STATUS_TONE[d.status]}>{status}</Badge>}
        </div>
        <div className="flex shrink-0 items-center gap-ctl-row">
          <span className="text-caption text-text-faint">{formatRelative(d.createdAt)}</span>
          {/* Accept and Reject in the ⋯ menu at the card's end, like every list's rows. */}
          {d.status === "pending" && (
            <ActionsDropdown
              iconOnly
              size="sm"
              label={t(`${targetLabel(d, isAr)} draft actions`, `إجراءات مسودة ${targetLabel(d, isAr)}`)}
              items={[
                { label: t("Accept", "قبول"), icon: "check", tone: "success", onSelect: () => void onAccept(d) },
                { label: t("Reject", "رفض"), icon: "times", tone: "danger", onSelect: () => onReject(d) },
              ]}
            />
          )}
        </div>
      </div>

      {/* The proposal, in the reviewer's hands verbatim. A draft
          summarised or trimmed is a draft nobody can judge. */}
      {voice ? (
        <VoiceDraftBody draft={d} voice={voice} isAr={isAr} />
      ) : (
        <p dir="auto" className="bidi-auto whitespace-pre-wrap text-[14px] leading-[1.6] text-text-secondary">
          {d.content}
        </p>
      )}

      <div className="flex flex-col gap-0.5 text-[11.5px] text-text-faint">
        <span dir="auto" className="bidi-auto">
          {summary}
        </span>
        <span>
          {t("From", "من")} {p.requestedBy}
          {inputs.length > 0 && ` · ${inputs.join(isAr ? "، " : ", ")}`}
        </span>
        {d.decidedAt && (
          <span>
            {status} {t("by", "بواسطة")} {d.decidedBy ?? t("someone", "شخص ما")} {formatRelative(d.decidedAt)}
          </span>
        )}
      </div>

    </article>
  );
}
