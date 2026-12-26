"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useApplyVoice } from "@/features/drafts";
import { errorText } from "@/lib/api/errorText";
import type { Lang, VoiceProfileDraft, Workspace } from "@/types";
import { draftVoice, trackOnboarding, type VoiceAnswers, type VoiceSetupBody } from "../api/onboarding.api";

/** The draft waits this long, then the editor opens with what we have (spec 4.6). */
export const DRAFT_TIMEOUT_MS = 20_000;

export type VoiceStage = { kind: "source" } | { kind: "reading" } | { kind: "review"; profile: VoiceProfileDraft; fallback: boolean; error?: string };

const emptyTrait = (trait = "") => ({ trait, doExample: "", dontExample: "", traitAr: "", doExampleAr: "", dontExampleAr: "" });

/** What the editor starts from when the draft didn't come: the chips they picked, or three empty cards. */
export function fallbackProfile(answers: VoiceAnswers | null): VoiceProfileDraft {
  const traits = answers?.traits.length ? answers.traits.map((t) => emptyTrait(t)) : [emptyTrait(), emptyTrait(), emptyTrait()];
  return { traits, channels: [], digits: "western", terms: [] };
}

const timeout = () => new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), DRAFT_TIMEOUT_MS));

/**
 * The voice setup's steps: draft from the source, review, then "Use this
 * voice" writes it into Personality & tone and opens the first tone check.
 * "Try again" regenerates once; after that the person edits by hand.
 */
export function useVoiceSetup(ws: Workspace, lang: Lang) {
  const router = useRouter();
  const applyVoice = useApplyVoice();
  const [stage, setStage] = useState<VoiceStage>({ kind: "source" });
  const [last, setLast] = useState<VoiceSetupBody | null>(null);
  const [retried, setRetried] = useState(false);

  const draft = useCallback(
    async (body: VoiceSetupBody) => {
      setLast(body);
      setStage({ kind: "reading" });
      const answers = body.source === "answers" ? body.answers : null;
      try {
        const result = await Promise.race([draftVoice(ws.id, body), timeout()]);
        trackOnboarding("voice_draft_generated", { source: body.source }, ws.id);
        setStage({ kind: "review", profile: result.profile, fallback: false });
      } catch (err) {
        // Never leave them on a spinner: the editor opens with what we have.
        const refused = err instanceof Error && err.message === "timeout" ? undefined : errorText(err, lang);
        setStage({ kind: "review", profile: fallbackProfile(answers), fallback: true, error: refused });
      }
    },
    [ws.id, lang]
  );

  const retry = useCallback(() => {
    if (!last || retried) return;
    setRetried(true);
    void draft(last);
  }, [last, retried, draft]);

  const accept = useCallback(
    (profile: VoiceProfileDraft) => {
      const traits = profile.traits.filter((t) => t.trait.trim() || t.traitAr?.trim());
      const terms = profile.terms.filter((t) => t.say.trim() || t.sayAr.trim() || t.avoid.trim());
      applyVoice(ws, { ...profile, traits, terms });
      trackOnboarding("voice_accepted", { traits: traits.length, terms: terms.length }, ws.id);
      router.push(`/w/${ws.slug}/compliance?tab=tone&first=1`);
    },
    [applyVoice, ws, router]
  );

  return { stage, draft, retry, canRetry: !!last && !retried, accept, back: () => setStage({ kind: "source" }) };
}
