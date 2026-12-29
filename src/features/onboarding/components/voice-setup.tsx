"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Badge, TypingDots } from "@/components/ui";
import { useBrandPage } from "@/contexts/pageGuards";
import { useInterfaceLang } from "@/contexts/useInterfaceLang";
import { accountCapabilities } from "@/lib/data/accountExperience";
import type { VoiceProfileDraft, Workspace } from "@/types";
import type { VoiceAnswers } from "../api/onboarding.api";
import { pick } from "../copy";
import { fallbackProfile, useVoiceSetup, type VoiceStage } from "../hooks/use-voice-setup";
import { VOICE_COPY as c } from "../voice-copy";
import { TaskCard, TaskShell } from "./task-shell";
import { VoicePaste, VoiceQuestions } from "./voice-source";
import { VoiceReview } from "./voice-review";
import { VoiceTry } from "./voice-try";

type Source = "paste" | "questions";

/** /w/[slug]/voice-setup (Stitch a5b): paste guidelines or answer five questions, review the draft, try it on a text. */
export function VoiceSetup({ slug, source, tryIt }: { slug: string; source: Source; /** Straight to the check, once there's a voice. */ tryIt: boolean }) {
  const page = useBrandPage(slug);
  return page ? <Body key={page.workspace.id} ws={page.workspace} initialSource={source} tryIt={tryIt} /> : null;
}

function firstStage(ws: Workspace, ai: boolean, tryIt: boolean): VoiceStage {
  if (ai && tryIt && (ws.strategy.voiceTraits ?? []).length) return { kind: "try" };
  // Nabeeh's draft and the tone check are a company's; a builder writes the client's voice by hand.
  return ai ? { kind: "source" } : { kind: "review", run: 0, profile: fallbackProfile(null), origin: "manual" };
}

function Body({ ws, initialSource, tryIt }: { ws: Workspace; initialSource: Source; tryIt: boolean }) {
  const { lang } = useInterfaceLang();
  const router = useRouter();
  const ai = accountCapabilities(ws.ownerAccountType ?? "studio").companyAi;
  const [first] = useState(() => firstStage(ws, ai, tryIt));
  const setup = useVoiceSetup(ws, lang, first);
  const [source, setSource] = useState<Source>(initialSource);
  // What they typed stays when they switch source, or come back from the review.
  const [pasted, setPasted] = useState("");
  const [answers, setAnswers] = useState<VoiceAnswers>({ traits: [], never: [], arabic: "", english: "", words: "", sample: "" });
  const { stage } = setup;
  const home = `/w/${ws.slug}/overview`;

  function accept(profile: VoiceProfileDraft, next: "brand" | "try") {
    setup.save(profile);
    if (next === "try") setup.toTry();
    else router.push(home);
  }

  return (
    <TaskShell ws={ws} lang={lang} screen="voice" stage={stage.kind} width="medium" badge={<Badge>{pick(c.page, lang)}</Badge>}>
      {stage.kind === "source" && source === "paste" && (
        <VoicePaste lang={lang} text={pasted} onText={setPasted} onSubmit={() => void setup.draft({ source: "guidelines", guidelines: pasted })} onQuestions={() => setSource("questions")} onManual={setup.manual} />
      )}
      {stage.kind === "source" && source === "questions" && (
        <VoiceQuestions lang={lang} answers={answers} onAnswers={setAnswers} onSubmit={() => void setup.draft({ source: "answers", answers })} onPaste={() => setSource("paste")} onManual={setup.manual} />
      )}
      {stage.kind === "reading" && (
        <TaskCard>
          <div role="status" className="flex flex-col items-center gap-space-6 py-space-11 text-center">
            <TypingDots label={pick(c.reading, lang)} />
            <p className="text-body text-text">{pick(c.reading, lang)}</p>
          </div>
        </TaskCard>
      )}
      {stage.kind === "review" && (
        <VoiceReview
          key={stage.run}
          lang={lang}
          initial={stage.profile}
          origin={stage.origin}
          error={stage.error}
          onRetry={setup.canRetry ? setup.retry : undefined}
          backLabel={ai ? (source === "paste" ? c.repaste : c.redo) : undefined}
          onBack={setup.toSource}
          onSave={(profile) => accept(profile, "brand")}
          // Without the tone check, approving has one place to go.
          onApprove={ai ? (profile) => accept(profile, "try") : undefined}
        />
      )}
      {stage.kind === "try" && <VoiceTry ws={ws} lang={lang} />}
    </TaskShell>
  );
}
