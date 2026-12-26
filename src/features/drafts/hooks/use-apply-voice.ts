"use client";

import { useCallback } from "react";
import { hasVoicePerChannel } from "@/lib/data/accountExperience";
import { useAppActions } from "@/contexts/AppContext";
import { uid } from "@/lib/utils";
import type { VoiceProfileDraft, Workspace } from "@/types";
import { newTerms } from "../utils/voice-draft";

/**
 * Writes a voice profile into Personality & tone. It adds and never replaces:
 * its traits and channels join the brand's, key terms the brand already has
 * are skipped, and the digit style is set only when the brand had none.
 * Used by Drafts (an accepted AI voice draft) and onboarding's voice setup.
 */
export function useApplyVoice() {
  const { addToStrategy, setKeyTerms, setVoiceProfile } = useAppActions();
  return useCallback(
    (ws: Workspace, voice: VoiceProfileDraft) => {
      const strategy = ws.strategy;
      if (voice.traits.length) addToStrategy(ws.id, { voiceTraits: voice.traits });
      const terms = newTerms(strategy.keyTerms ?? [], voice.terms);
      if (terms.length) setKeyTerms(ws.id, [...(strategy.keyTerms ?? []), ...terms.map((t) => ({ ...t, id: uid() }))]);
      setVoiceProfile(ws.id, {
        // Channels join only on a brand that has the voice per channel (a paid Company's).
        voiceChannels: hasVoicePerChannel(ws)
          ? [...(strategy.voiceChannels ?? []), ...voice.channels.map((ch) => ({ ...ch, id: uid() }))]
          : (strategy.voiceChannels ?? []),
        digits: strategy.digits ?? voice.digits,
      });
    },
    [addToStrategy, setKeyTerms, setVoiceProfile]
  );
}
