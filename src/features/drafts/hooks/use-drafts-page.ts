"use client";

import { accountCapabilities, hasVoicePerChannel } from "@/lib/data/accountExperience";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useUrlTab } from "@/hooks/useUrlTab";
import { useAppActions } from "@/contexts/AppContext";
import { useBrandPage } from "@/contexts/pageGuards";
import { useDialog, useToast } from "@/components/ui";
import { API_ENABLED } from "@/lib/api/client";
import { errorText } from "@/lib/api/errorText";
import { uid } from "@/lib/utils";
import type { StrategyProposal } from "@/features/strategy";
import type { Draft, StrategyTextField, VoiceProfileDraft } from "@/types";
import { newTerms, voiceDraftOf } from "../utils/voice-draft";
import { decideAiDraft, listAiDrafts } from "../api/drafts.api";
import { AR_FIELD_LABEL, FIELD_LABEL, PAGE_SECTION } from "../constants";

const DRAFTS_TABS = ["pending", "decided"] as const;
export type DraftsTab = (typeof DRAFTS_TABS)[number];

export function targetLabel(d: Draft, isAr = false) {
  if (d.targetType === "strategyField") return (isAr ? AR_FIELD_LABEL : FIELD_LABEL)[d.targetRef] ?? d.targetRef;
  if (d.targetType === "voiceProfile") return isAr ? "ملف الصوت" : "Voice profile";
  if (d.targetType === "strategyImport") return isAr ? "الاستراتيجية من مستند" : "Strategy from a document";
  return d.targetRef;
}

/**
 * One queue for everything proposed into this brand.
 *
 * Discovery forms, document import and palette extraction all write here rather than
 * into the brand, and this is where a person decides. Keeping it in one place
 * is the point: a reviewer should not have to visit eight tabs to find out what
 * is waiting, and a producer should not get to choose whether it is reviewed.
 *
 * Two stores feed it: the brand document's own drafts, and the Brand Brain's
 * (AI runs on the server write there, outside the document). Both are shown
 * together, newest first; deciding an AI draft records the decision on the
 * server, and accepting one then writes it into the brand like any other.
 */
export function useDraftsPage(slug: string) {
  const { acceptDraft, rejectDraft, setStrategyText, addToStrategy, setKeyTerms, setVoiceProfile } = useAppActions();
  // An AI Connector's Strategy proposal is reviewed item by item, then accepted.
  const [reviewing, setReviewing] = useState<{ draft: Draft; proposal: StrategyProposal } | null>(null);
  const { showToast } = useToast();
  const { confirm } = useDialog();
  const page = useBrandPage(slug);
  const ws = page?.workspace;
  const [tab, setTab] = useUrlTab(DRAFTS_TABS, "pending");
  const [aiDrafts, setAiDrafts] = useState<Draft[]>([]);
  const brandId = ws?.id;

  const loadAi = useCallback(() => {
    if (!API_ENABLED || !brandId) return;
    listAiDrafts(brandId)
      .then(setAiDrafts)
      // The document's drafts still show; the AI ones come back on the next visit.
      .catch(() => setAiDrafts([]));
  }, [brandId]);
  useEffect(loadAi, [loadAi]);

  const aiIds = useMemo(() => new Set(aiDrafts.map((d) => d.id)), [aiDrafts]);
  const { pending, decided } = useMemo(() => {
    const all = [...(ws?.drafts ?? []), ...aiDrafts].sort((a, b) => b.createdAt - a.createdAt);
    return {
      pending: all.filter((d) => d.status === "pending"),
      decided: all.filter((d) => d.status !== "pending"),
    };
  }, [ws?.drafts, aiDrafts]);

  if (!page || !ws) return null;

  /**
   * Accepting overwrites whatever is in the field today, so when there is
   * something to lose the person is shown it first. A confirm on an empty
   * field would be ceremony; a silent overwrite of a written positioning
   * statement would be a loss.
   */
  async function accept(d: Draft) {
    if (d.targetType === "strategyImport") {
      try {
        setReviewing({ draft: d, proposal: JSON.parse(d.content) as StrategyProposal });
      } catch {
        showToast(page!.isAr ? "تعذّرت قراءة هذه المسودة." : "Couldn't read this draft.", "danger");
      }
      return;
    }
    const current =
      d.targetType === "strategyField"
        ? ((ws!.strategy as unknown as Record<string, string | undefined>)[d.targetRef] ?? "")
        : "";

    if (current.trim()) {
      const ok = await confirm({
        title: page!.isAr ? `استبدال ${targetLabel(d, true)}؟` : `Replace ${targetLabel(d)}?`,
        body: page!.isAr
          ? `يوجد نص مكتوب هنا بالفعل، والقبول يستبدله.\n\nالحالي:\n${current.slice(0, 220)}`
          : `There is already something written here. Accepting replaces it.\n\nCurrent:\n${current.slice(0, 220)}`,
        confirmLabel: page!.isAr ? "استبدله" : "Replace it",
        tone: "danger",
        isAr: page!.isAr,
      });
      if (!ok) return;
    }
    if (aiIds.has(d.id)) {
      const decided = await decideOnServer(d, "accepted");
      if (!decided) return;
      // The server recorded it; the brand document takes the value here.
      if (d.targetType === "strategyField") {
        const ar = d.targetRef.endsWith("Ar");
        const field = (ar ? d.targetRef.slice(0, -2) : d.targetRef) as StrategyTextField;
        setStrategyText(ws!.id, field, d.content, ar ? "ar" : "en");
      }
      const voice = voiceDraftOf(d);
      if (voice) applyVoice(voice);
    } else {
      acceptDraft(ws!.id, d.id);
    }
    showToast(page!.isAr ? `قُبلت في ${targetLabel(d, true)}.` : `Accepted into ${targetLabel(d)}.`, "success");
  }

  /**
   * A voice draft adds to Personality & tone and never replaces: its traits
   * and channels join the brand's, key terms the brand already has are
   * skipped, and the digit style is set only when the brand had none.
   */
  function applyVoice(voice: VoiceProfileDraft) {
    const strategy = ws!.strategy;
    if (voice.traits.length) addToStrategy(ws!.id, { voiceTraits: voice.traits });
    const terms = newTerms(strategy.keyTerms ?? [], voice.terms);
    if (terms.length) setKeyTerms(ws!.id, [...(strategy.keyTerms ?? []), ...terms.map((t) => ({ ...t, id: uid() }))]);
    setVoiceProfile(ws!.id, {
      // Channels join only on a brand that has the voice per channel (a paid Company's).
      voiceChannels: hasVoicePerChannel(ws!)
        ? [...(strategy.voiceChannels ?? []), ...voice.channels.map((ch) => ({ ...ch, id: uid() }))]
        : (strategy.voiceChannels ?? []),
      digits: strategy.digits ?? voice.digits,
    });
  }

  /** Records an AI draft's decision on the server and refreshes the list. */
  async function decideOnServer(d: Draft, decision: "accepted" | "rejected") {
    try {
      await decideAiDraft(ws!.id, d.id, decision);
      loadAi();
      return true;
    } catch (err) {
      loadAi();
      showToast(
        errorText(err, page!.isAr ? "ar" : "en", { en: "That decision wasn't saved.", ar: "لم يُحفظ هذا القرار." }),
        "danger"
      );
      return false;
    }
  }

  // Rejecting is destructive (the draft leaves the queue), so it asks first like every Reject.
  async function reject(d: Draft) {
    const ok = await confirm({
      title: page!.isAr ? "رفض هذه المسودة؟" : "Reject this draft?",
      body: page!.isAr ? "تخرج من قائمة المراجعة، وتُحفظ مع مبرراتها في المرفوضة." : "It leaves the review queue and is kept, with its reasoning, under Rejected.",
      confirmLabel: page!.isAr ? "رفض" : "Reject",
      tone: "danger",
      isAr: page!.isAr,
    });
    if (!ok) return;
    if (aiIds.has(d.id)) {
      if (!(await decideOnServer(d, "rejected"))) return;
    } else {
      rejectDraft(ws!.id, d.id);
    }
    showToast(page!.isAr ? "رُفضت، وحُفظت مع مبرراتها." : "Rejected — kept with its reasoning.");
  }

  return {
    shell: { workspace: ws, section: PAGE_SECTION.en, arSection: PAGE_SECTION.ar, width: "full" as const },
    view: {
      isAr: page.isAr,
      tab,
      onTab: setTab,
      pending,
      decided,
      shown: tab === "pending" ? pending : decided,
      onAccept: accept,
      onReject: reject,
      workspace: ws,
      reviewing,
      onReviewClose: () => setReviewing(null),
      // Adding from the review accepts the draft on the server.
      onReviewed: async () => {
        if (reviewing) await decideOnServer(reviewing.draft, "accepted");
      },
      // A company brand has no Discovery (plan limits v5.2).
      discoveryHref: accountCapabilities(ws.ownerAccountType ?? "studio").discovery ? `/w/${ws.slug}/discovery` : null,
    },
  };
}
