"use client";

import { demoTriesLeft } from "@/lib/data/demo";
import { hasVoicePerChannel } from "@/lib/data/accountExperience";
import { useEffect, useState } from "react";
import { Button, Icon, Section, useToast } from "@/components/ui";
import { API_ENABLED } from "@/lib/api/client";
import { errorText } from "@/lib/api/errorText";
import { plural } from "@/lib/i18n/plural";
import type { Allowance } from "@/features/briefs";
import type { Workspace } from "@/types";
import { strategyCopy } from "../../../copy";
import { draftVoice, getAiLimits } from "../../../api/voice.api";

/** Section copy on builder plans, a writing task on company plans: whichever the plan has. */
function voiceTool(tools: Record<string, Allowance>) {
  return tools.writing ?? tools.section_copy ?? null;
}

function leftLine(a: Allowance | null, isAr: boolean) {
  if (!a || a.limit === null) return null;
  const demo = demoTriesLeft(a, isAr);
  if (demo) return demo;
  const left = a.left ?? 0;
  return isAr
    ? `يتبقى ${plural("ar", left, { zero: "لا شيء", one: "استخدام واحد", two: "استخدامان", few: "{n} استخدامات", many: "{n} استخدامًا", other: "{n} استخدام" })} من ${a.limit} هذا الشهر`
    : `${plural("en", left, { one: "{n} use", other: "{n} uses" })} left of ${a.limit} this month`;
}

/**
 * Drafting the voice with AI: one button that reads the strategy and puts a
 * voice profile (traits, channel registers, key terms) in Drafts. Says what's
 * left of the month's writing limit before it's used, and where the draft
 * went after. Only where the server is (the demo build has no AI).
 */
export function VoiceDraftPanel({ ws, isAr }: { ws: Workspace; isAr: boolean }) {
  const c = strategyCopy(isAr).voice;
  const { showToast } = useToast();
  const [allowance, setAllowance] = useState<Allowance | null>(null);
  const [busy, setBusy] = useState(false);
  const [drafted, setDrafted] = useState(false);

  useEffect(() => {
    if (!API_ENABLED) return;
    getAiLimits(ws.id)
      .then((limits) => setAllowance(voiceTool(limits.tools)))
      .catch(() => setAllowance(null));
  }, [ws.id]);

  if (!API_ENABLED) return null;

  async function run() {
    setBusy(true);
    try {
      const result = await draftVoice(ws.id);
      setAllowance(result.allowance);
      setDrafted(true);
      showToast(c.drafted, "success");
    } catch (err) {
      showToast(errorText(err, isAr ? "ar" : "en", c.failed), "danger");
    }
    setBusy(false);
  }

  const left = leftLine(allowance, isAr);
  return (
    <Section title={c.draftTitle} icon="robot">
      <p className="text-body text-text-muted">{hasVoicePerChannel(ws) ? c.draftHint : c.draftHintNoChannels}</p>
      <div className="flex flex-wrap items-center gap-ctl-row">
        <Button variant="secondary" size="sm" onClick={() => void run()} loading={busy} loadingText={c.drafting} icon={<Icon name="robot" size={16} />}>
          {c.draft}
        </Button>
        {drafted && (
          <Button variant="ghost" size="sm" href={`/w/${ws.slug}/drafts`} icon={<Icon name="inbox" size={16} />}>
            {c.openDrafts}
          </Button>
        )}
        {left && <span className="text-caption text-text-muted">{left}</span>}
      </div>
    </Section>
  );
}
