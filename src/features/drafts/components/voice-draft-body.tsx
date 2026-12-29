"use client";

import { Icon } from "@/components/ui";
import { strategyCopy } from "@/features/strategy";
import type { Draft, VoiceProfileDraft } from "@/types";

/**
 * A voice draft, read as what it proposes rather than as JSON: the traits
 * with their do and don't, each channel's register, the key terms, and any
 * word the brand avoids that the draft used (checked on the server).
 */
export function VoiceDraftBody({ draft, voice, isAr }: { draft: Draft; voice: VoiceProfileDraft; isAr: boolean }) {
  const c = strategyCopy(isAr).voice;
  const t = (en: string, ar: string) => (isAr ? ar : en);
  const pick = (en?: string, ar?: string) => (isAr ? ar || en : en || ar) || "";
  const flags = draft.provenance.termFlags ?? [];
  const words = [...new Set(flags.flatMap((f) => f.words))];

  return (
    <div className="flex flex-col gap-space-5 text-body">
      {words.length > 0 && (
        <p role="note" className="flex items-start gap-space-3 rounded-lg bg-warning-soft px-space-5 py-space-3 text-warning">
          <Icon name="exclamation-circle" size={16} className="mt-0.5 shrink-0" />
          <span>
            {t("Uses words the brand avoids:", "يستخدم كلمات يتجنبها البراند:")}{" "}
            {words.map((w, i) => (
              <span key={w}>
                {i > 0 && (isAr ? "، " : ", ")}
                <bdi>{w}</bdi>
              </span>
            ))}
          </span>
        </p>
      )}
      {voice.traits.length > 0 && (
        <div className="flex flex-col gap-space-3">
          <h3 className="text-caption text-text-muted">{t("Voice traits", "سمات الصوت")}</h3>
          <ul className="flex flex-col gap-space-4">
            {voice.traits.map((trait, i) => (
              <li key={i} className="flex flex-col gap-space-1">
                <span dir="auto" className="font-semibold">{pick(trait.trait, trait.traitAr)}</span>
                <span dir="auto" className="flex items-start gap-space-2 text-text-secondary">
                  <Icon name="check" size={16} className="mt-0.5 shrink-0 text-success" />
                  {pick(trait.doExample, trait.doExampleAr)}
                </span>
                <span dir="auto" className="flex items-start gap-space-2 text-text-muted">
                  <Icon name="times" size={16} className="mt-0.5 shrink-0 text-danger" />
                  {pick(trait.dontExample, trait.dontExampleAr)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {voice.channels.length > 0 && (
        <div className="flex flex-col gap-space-3">
          <h3 className="text-caption text-text-muted">{c.channelsTitle}</h3>
          <ul className="flex flex-col gap-space-2">
            {voice.channels.map((ch, i) => (
              <li key={i} dir="auto">
                <span className="font-semibold">{pick(ch.channel, ch.channelAr)}</span>
                {" · "}
                {c.registers[ch.register] ?? ch.register}
                {pick(ch.note, ch.noteAr) && <span className="text-text-muted"> — {pick(ch.note, ch.noteAr)}</span>}
              </li>
            ))}
          </ul>
          <span className="text-caption text-text-muted">
            {c.digits}: {voice.digits === "arabic_indic" ? c.arabicIndic : c.western}
          </span>
        </div>
      )}
      {voice.terms.length > 0 && (
        <div className="flex flex-col gap-space-3">
          <h3 className="text-caption text-text-muted">{t("Key terms", "المصطلحات الأساسية")}</h3>
          <ul className="flex flex-col gap-space-2">
            {voice.terms.map((term, i) => (
              <li key={i}>
                <bdi className="font-semibold">{term.say}</bdi> · <bdi dir="rtl">{term.sayAr}</bdi>
                {term.avoid && (
                  <span className="text-text-muted">
                    {" "}— {t("not", "لا")} <bdi>{term.avoid}</bdi>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
