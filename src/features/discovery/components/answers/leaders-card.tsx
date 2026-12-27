"use client";

import { Button, useToast } from "@/components/ui";
import type { ResponsesView } from "../../types";
import { publicUrl } from "../../utils/public-url";

type LeadersCardProps = {
  leaders: NonNullable<ResponsesView["leaders"]>;
  /** The one link every leader answers on; null once it is closed. */
  token: string | null;
  /** Whose answers the page shows below. */
  current: string | null;
  onSelect: (responseId: string) => void;
  isAr: boolean;
};

/**
 * Who has answered a leadership questionnaire (Stitch e1/e2): each leader with
 * where they stand, and the link to send the next one. Picking a leader shows
 * their answers below. Leaders share one link, so it is copied once, here.
 */
export function LeadersCard({ leaders, token, current, onSelect, isAr }: LeadersCardProps) {
  const t = (en: string, ar: string) => (isAr ? ar : en);
  const { showToast } = useToast();
  const copy = async () => {
    if (!token) return;
    try {
      await navigator.clipboard.writeText(publicUrl(token));
      showToast(t("Link copied", "نُسخ الرابط"), "success");
    } catch {
      showToast(t("Couldn't copy the link.", "تعذّر نسخ الرابط."), "danger");
    }
  };
  return (
    <section aria-labelledby="leaders-title" className="flex flex-col gap-space-6 rounded-card border border-hairline bg-surface-0 p-space-8" data-leaders>
      <div className="flex flex-col gap-space-2">
        <div className="flex items-center justify-between gap-space-4">
          <h2 id="leaders-title" className="text-h5 font-semibold text-text">{t("Leaders", "القياديون")}</h2>
          {token && (
            <Button variant="secondary" size="xs" onClick={() => void copy()} className="print:hidden">
              {t("Copy link", "نسخ الرابط")}
            </Button>
          )}
        </div>
        <p className="text-caption text-text-muted">
          {t("Every leader answers the same questions, privately, on this link.", "يجيب كل قيادي عن الأسئلة نفسها على هذا الرابط، ولا يرى إجابات غيره.")}
        </p>
      </div>
      {leaders.length === 0 ? (
        <p className="text-body text-text-muted">{t("No one has answered yet.", "لم يُجب أحد بعد.")}</p>
      ) : (
        <ul className="flex flex-col gap-space-3">
          {leaders.map((l, i) => (
            <li key={l.id}>
              <button /* button-audit-ignore: a selectable row, whose answers show below */
                type="button"
                aria-pressed={current === l.id}
                onClick={() => onSelect(l.id)}
                className={`flex w-full flex-col rounded-control border p-space-4 text-start ${current === l.id ? "border-accent" : "border-hairline"}`}
              >
                <span className="text-body font-semibold text-text"><bdi>{l.name || t(`Leader ${i + 1}`, `القيادي ${i + 1}`)}</bdi></span>
                <span className={`text-caption font-semibold ${l.submittedAt ? "text-success" : "text-warning"}`}>
                  {l.submittedAt ? t("Answers submitted", "اكتملت الإجابة") : t("Not submitted yet", "بانتظار الإجابة")}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
