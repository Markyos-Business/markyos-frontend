"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { useAppActions } from "@/contexts/AppContext";
import { Badge, Button, EmptyHint, Section, useDialog, useToast } from "@/components/ui";
import { InputField } from "@/components/ui";
import { API_ENABLED, ApiError } from "@/lib/api/client";
import { formatRelative } from "@/lib/utils";
import type { ApprovalStatus, Workspace } from "@/types";

type Props = { ws: Workspace; canGovern: boolean; canPropose: boolean; isAr: boolean };

/** The server confirms every proposal and decision before it appears here. */
export function ApprovalSection({ ws, canGovern, canPropose, isAr }: Props) {
  const { proposeApproval, resolveApproval, refreshApprovals } = useAppActions();
  const { showToast } = useToast();
  const { confirm } = useDialog();
  const [text, setText] = useState("");
  // The one-line proposal form, opened from the section's head.
  const [writing, setWriting] = useState(false);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(API_ENABLED);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reads, setReads] = useState(0);
  const inFlight = useRef(false);
  const attempt = useRef<{ key: string; id: string } | null>(null);

  useEffect(() => {
    if (!API_ENABLED) return;
    let canceled = false;
    void refreshApprovals(ws.id).then(
      () => { if (!canceled) { setLoading(false); setError(null); } },
      () => { if (!canceled) { setLoading(false); setError(isAr ? "تعذّر تحميل طلبات الاعتماد. حاول التحديث مجددًا." : "The approval queue could not be loaded. Try refreshing again."); } },
    );
    return () => { canceled = true; };
  }, [ws.id, reads, refreshApprovals, isAr]);

  async function propose(event: FormEvent) {
    event.preventDefault();
    if (!canPropose || inFlight.current || !text.trim()) return;
    inFlight.current = true;
    setBusy("proposal");
    setError(null);
    try {
      const key = JSON.stringify([ws.id, text.trim()]);
      if (attempt.current?.key !== key) attempt.current = { key, id: crypto.randomUUID() };
      await proposeApproval(ws.id, text.trim(), attempt.current.id);
      attempt.current = null;
      setText("");
      setWriting(false);
      showToast(isAr ? "تم إرسال المقترح لمراجعة المالك." : "Change proposed — waiting on an owner to review.", "success");
    } catch {
      setError(isAr ? "تعذّر إرسال المقترح. احتفظنا بالنص؛ حاول مجددًا." : "Your proposal could not be sent. Your text is kept; try again.");
    } finally { inFlight.current = false; setBusy(null); }
  }

  async function decide(id: string, status: Exclude<ApprovalStatus, "pending">) {
    if (!canGovern || inFlight.current) return;
    // Rejecting can't be taken back, so it asks first; approving is the queue's everyday job.
    if (status === "rejected") {
      const ok = await confirm({
        title: isAr ? "رفض هذا المقترح؟" : "Reject this proposal?",
        body: isAr ? "يُغلق المقترح ولا يمكن اعتماده بعد ذلك." : "It's closed and can't be approved afterwards.",
        confirmLabel: isAr ? "رفض" : "Reject",
        tone: "danger",
        isAr,
      });
      if (!ok) return;
    }
    inFlight.current = true;
    setBusy(id);
    setError(null);
    try {
      await resolveApproval(ws.id, id, status, (notes[id] ?? "").trim());
      showToast(status === "approved" ? (isAr ? "تم اعتماد المقترح." : "Proposal approved.") : (isAr ? "تم رفض المقترح." : "Proposal rejected."), "success");
    } catch (failure) {
      setError(failure instanceof ApiError && failure.status === 409
        ? (isAr ? "تم اتخاذ قرار بشأن هذا المقترح مسبقًا. حدّث القائمة للاطلاع على القرار الحالي." : "This proposal was already decided. Refresh the queue to see the current decision.")
        : (isAr ? "تعذّر حفظ القرار. لم يتم تأكيد أي تغيير." : "The decision could not be saved. No change has been confirmed."));
    } finally { inFlight.current = false; setBusy(null); }
  }

  const statusLabel = (status: ApprovalStatus) => isAr
    ? ({ pending: "قيد الانتظار", approved: "معتمد", rejected: "مرفوض" }[status])
    : ({ pending: "Pending", approved: "Approved", rejected: "Rejected" }[status]);

  const lang = isAr ? "ar" : "en";
  const pending = ws.approvals.filter((a) => a.status === "pending").length;
  return (
    <Section
      title={`${isAr ? "قائمة الاعتماد" : "Approval queue"} (${pending})`}
      right={canPropose && <Button variant="ghost" size="sm" aria-expanded={writing} onClick={() => setWriting((w) => !w)}>{writing ? (isAr ? "إلغاء" : "Cancel") : (isAr ? "اقتراح تعديل" : "Propose a change")}</Button>}
    >
      {canPropose && writing && <form onSubmit={(event) => void propose(event)} className="flex items-end gap-ctl-row" aria-busy={busy === "proposal"}>
        <InputField dir="auto" autoFocus value={text} onChange={(event) => setText(event.target.value)} maxLength={2000} disabled={loading || busy !== null}
          aria-label={isAr ? "صف التغيير الذي تقترحه" : "Describe the change you're proposing"}
          placeholder={isAr ? "مثل: إضافة لون ثانوي جديد" : "e.g. Add a new secondary colour"} className="flex-1" />
        <Button type="submit" variant="primary" disabled={loading || busy !== null} className="shrink-0">{busy === "proposal" ? (isAr ? "جارٍ الإرسال…" : "Sending…") : (isAr ? "اقتراح" : "Propose")}</Button>
      </form>}
      {!canPropose && <p className="text-caption text-text-muted">{isAr ? "يمكنك الاطلاع على المقترحات. يمكن للمالك والمحررين اقتراح تغييرات." : "You can view proposals. Owners and editors can propose changes."}</p>}
      {error && (
        <div className="flex flex-wrap items-center gap-ctl-row">
          <p role="alert" className="text-caption text-danger">{error}</p>
          <Button variant="secondary" size="sm" disabled={loading || busy !== null} onClick={() => { setLoading(true); setReads((n) => n + 1); }}>{isAr ? "تحديث الطلبات" : "Refresh approvals"}</Button>
        </div>
      )}
      {ws.approvals.length === 0 ? <EmptyHint>{loading ? (isAr ? "جارٍ تحميل المقترحات…" : "Loading proposals…") : (isAr ? "لا توجد مقترحات بعد. يقترح المحررون التغييرات ويعتمدها المالك أو يرفضها." : "No proposals yet. Editors propose changes here; owners approve or reject them.")}</EmptyHint> : <div className="flex flex-col gap-space-4">{ws.approvals.map((approval) => (
        // A card with its decision at its foot, as the designer drew it (c25).
        <article key={approval.id} data-approval={approval.status} className="flex flex-col gap-space-4 rounded-lg border border-hairline p-space-6">
          <div className="flex items-start justify-between gap-space-4">
            <h3 dir="auto" className="bidi-auto min-w-0 flex-1 text-body font-semibold text-text [overflow-wrap:anywhere]">{approval.summary}</h3>
            <span className="flex shrink-0 gap-space-3">
              {approval.legacy && <Badge tone="neutral">{isAr ? "سجل سابق" : "Earlier record"}</Badge>}
              <Badge tone={approval.status === "approved" ? "success" : approval.status === "rejected" ? "danger" : "warning"}>{statusLabel(approval.status)}</Badge>
            </span>
          </div>
          <p className="text-caption text-text-muted">
            {approval.resolvedBy
              ? <>{approval.status === "approved" ? (isAr ? "اعتمده " : "Approved by ") : (isAr ? "رفضه " : "Rejected by ")}<bdi>{approval.resolvedBy}</bdi>{approval.resolvedAt ? ` · ${formatRelative(approval.resolvedAt, undefined, lang)}` : ""}</>
              : <>{isAr ? "أرسله للاعتماد " : "Sent for approval by "}<bdi>{approval.proposedBy}</bdi>{` · ${formatRelative(approval.createdAt, undefined, lang)}`}</>}
          </p>
          {approval.reviewNote && <p dir="auto" className="bidi-auto text-caption text-text-muted">{approval.reviewNote}</p>}
          {approval.status === "pending" && canGovern && <>
            <InputField size="sm" dir="auto" value={notes[approval.id] ?? ""} onChange={(event) => setNotes((previous) => ({ ...previous, [approval.id]: event.target.value }))} maxLength={2000} disabled={loading || busy !== null}
              aria-label={`${isAr ? "ملاحظة المراجعة: " : "Review note for "}${approval.summary}`}
              placeholder={isAr ? "ملاحظة مراجعة اختيارية" : "Optional review note"} />
            <div className="flex items-center gap-space-3">
              <Button variant="primary" size="sm" loading={busy === approval.id} disabled={loading || busy !== null} aria-label={isAr ? `اعتماد ${approval.summary}` : `Approve ${approval.summary}`} onClick={() => void decide(approval.id, "approved")}>{isAr ? "اعتماد" : "Approve"}</Button>
              <Button variant="secondary" size="sm" disabled={loading || busy !== null} aria-label={isAr ? `رفض ${approval.summary}` : `Reject ${approval.summary}`} onClick={() => void decide(approval.id, "rejected")}>{isAr ? "رفض" : "Reject"}</Button>
            </div>
          </>}
        </article>
      ))}</div>}
    </Section>
  );
}
