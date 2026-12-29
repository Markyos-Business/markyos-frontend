"use client";

import { useAppActions } from "@/contexts/AppContext";
import { useEffect, useState } from "react";
import { API_ENABLED } from "@/lib/api/client";
import { ActionsDropdown, Badge, Button, EmptyHint, Section, useToast } from "@/components/ui";
import { formatRelative } from "@/lib/utils";
import type { Workspace } from "@/types";

/**
 * Client sign-off. Clients leave these on the published guideline, section by
 * section. Resolving them belongs here rather than on the guideline itself:
 * the client should not be able to close their own note.
 */
export function SignOffSection({ ws, canGovern, isAr }: { ws: Workspace; canGovern: boolean; isAr: boolean }) {
  const { resolveSignOffPin, refreshSignOffPins } = useAppActions();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(API_ENABLED);
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    if (!API_ENABLED) return;
    let canceled = false;
    void refreshSignOffPins(ws.id).then(
      () => { if (!canceled) { setLoading(false); setError(null); } },
      () => { if (!canceled) { setLoading(false); setError(isAr ? "تعذّر تحميل الملاحظات. حاول التحديث مجددًا." : "Notes could not be loaded. Try refreshing again."); } },
    );
    return () => { canceled = true; };
  }, [ws.id, refresh, refreshSignOffPins, isAr]);

  async function resolve(pinId: string) {
    setPending(pinId);
    setError(null);
    try {
      await resolveSignOffPin(ws.id, pinId);
      showToast(isAr ? "تمت معالجة الملاحظة." : "Marked as handled.", "success");
    } catch {
      setError(isAr ? "تعذّر تحديث الملاحظة. لم يتم تأكيد معالجتها." : "The note could not be updated. It has not been marked as handled.");
    } finally { setPending(null); }
  }
  const openPins = ws.signOffPins.filter((p) => !p.resolved);
  const pins = [...ws.signOffPins].sort((a, b) => Number(a.resolved) - Number(b.resolved) || b.createdAt - a.createdAt);

  return (
    <Section
      title={isAr ? "ملاحظات العميل الأخيرة" : "Latest client notes"}
      right={openPins.length > 0 && <span className="text-caption tabular-nums text-text-muted">{openPins.length} {isAr ? "مفتوحة" : "open"}</span>}
    >
      {error && (
        <div className="flex flex-wrap items-center gap-ctl-row">
          <p role="alert" className="text-caption text-danger">{error}</p>
          <Button variant="secondary" size="sm" disabled={loading} onClick={() => { setLoading(true); setRefresh((n) => n + 1); }}>{isAr ? "تحديث الملاحظات" : "Refresh notes"}</Button>
        </div>
      )}
      {pins.length === 0 ? (
        <EmptyHint>{loading ? (isAr ? "جارٍ تحميل ملاحظات المراجعة…" : "Loading review notes…") : (isAr ? "لا توجد ملاحظات بعد. تظهر هنا ملاحظات المراجعين على الدليل المنشور." : "Nothing yet. Reviewers leave notes on each section of the published guideline, and they land here.")}</EmptyHint>
      ) : (
        <div className="flex flex-col gap-space-4">
          {pins.map((p) => (
            <article key={p.id} className="flex flex-col gap-space-1 rounded-lg border border-hairline bg-canvas p-space-6">
              <div className="flex items-center justify-between gap-space-4">
                <span className="min-w-0 truncate text-body font-semibold text-text"><bdi>{p.authorName}</bdi> · {p.section}</span>
                <span className="flex shrink-0 items-center gap-space-3">
                  {p.resolved && <Badge tone="success">{isAr ? "عولجت" : "Handled"}</Badge>}
                  <span className="text-caption text-text-muted">{formatRelative(p.createdAt, undefined, isAr ? "ar" : "en")}</span>
                  {!p.resolved && canGovern && (
                    <ActionsDropdown
                      iconOnly
                      size="sm"
                      label={isAr ? `إجراءات ملاحظة ${p.authorName}` : `${p.authorName}'s note actions`}
                      items={[{ label: pending === p.id ? (isAr ? "جارٍ الحفظ…" : "Saving…") : (isAr ? "تمت المعالجة" : "Mark handled"), icon: "check", tone: "success", disabled: pending !== null, onSelect: () => void resolve(p.id) }]}
                    />
                  )}
                </span>
              </div>
              <p dir="auto" className="bidi-auto text-pretty text-body text-text-muted">{p.note}</p>
            </article>
          ))}
        </div>
      )}
    </Section>
  );
}
