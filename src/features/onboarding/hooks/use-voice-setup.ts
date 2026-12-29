"use client";

import { useCallback, useState } from "react";
import { useApplyVoice } from "@/features/drafts";
import { errorText } from "@/lib/api/errorText";
import type { Lang, VoiceProfileDraft, Workspace } from "@/types";
import { draftVoice, trackOnboarding, type VoiceAnswers, type VoiceSetupBody } from "../api/onboarding.api";

/** The draft waits this long, then the editor opens with what we have (spec 4.6). */
export const DRAFT_TIMEOUT_MS = 20_000;

/** How the voice on the review screen got there. */
export type VoiceOrigin = "draft" | "fallback" | "manual";
export type VoiceStage = { kind: "source" } | { kind: "reading" } | { kind: "review"; run: number; profile: VoiceProfileDraft; origin: VoiceOrigin; error?: string } | { kind: "try" };

const emptyTrait = (trait = "") => ({ trait, doExample: "", dontExample: "", traitAr: "", doExampleAr: "", dontExampleAr: "" });

/** What the editor starts from when the draft didn't come: the chips they picked, or three empty cards. */
export function fallbackProfile(answers: VoiceAnswers | null): VoiceProfileDraft {
  const traits = answers?.traits.length ? answers.traits.map((t) => emptyTrait(t)) : [emptyTrait(), emptyTrait(), emptyTrait()];
  return { traits, channels: [], digits: "western", terms: [] };
}

const timeout = () => new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), DRAFT_TIMEOUT_MS));

/**
 * The voice task's steps: draft from the source (or start by hand), review,
 * then saving writes it into Personality & tone. "Try again" regenerates
 * once; after that the person edits by hand.
 */
export function useVoiceSetup(ws: Workspace, lang: Lang, start: VoiceStage) {
  const applyVoice = useApplyVoice();
  const [stage, setStage] = useState<VoiceStage>(start);
  const [last, setLast] = useState<VoiceSetupBody | null>(null);
  const [retried, setRetried] = useState(false);

  const review = useCallback((profile: VoiceProfileDraft, origin: VoiceOrigin, error?: string) => {
    setStage((prev) => ({ kind: "review", run: prev.kind === "review" ? prev.run + 1 : Date.now(), profile, origin, error }));
  }, []);

  const draft = useCallback(
    async (body: VoiceSetupBody) => {
      setLast(body);
      setStage({ kind: "reading" });
      try {
        const result = await Promise.race([draftVoice(ws.id, body), timeout()]);
        void trackOnboarding("voice_draft_generated", { source: body.source }, ws.id);
        review(result.profile, "draft");
      } catch (err) {
        // Never leave them on a spinner: the editor opens with what we have.
        const refused = err instanceof Error && err.message === "timeout" ? undefined : errorText(err, lang);
        review(fallbackProfile(body.source === "answers" ? body.answers : null), "fallback", refused);
      }
    },
    [ws.id, lang, review]
  );

  const retry = useCallback(() => {
    if (!last || retried) return;
    setRetried(true);
    void draft(last);
  }, [last, retried, draft]);

  const save = useCallback(
    (profile: VoiceProfileDraft) => {
      const traits = profile.traits.filter((t) => t.trait.trim() || t.traitAr?.trim());
      const terms = profile.terms.filter((t) => t.say.trim() || t.sayAr.trim() || t.avoid.trim());
      applyVoice(ws, { ...profile, traits, terms });
      void trackOnboarding("voice_accepted", { traits: traits.length, terms: terms.length }, ws.id);
    },
    [applyVoice, ws]
  );

  return {
    stage,
    draft,
    retry,
    canRetry: !!last && !retried,
    save,
    manual: () => review(fallbackProfile(null), "manual"),
    toSource: () => setStage({ kind: "source" }),
    toTry: () => setStage({ kind: "try" }),
  };
}
