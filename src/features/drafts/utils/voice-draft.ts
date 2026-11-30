import type { Draft, KeyTerm, VoiceProfileDraft } from "@/types";

/** A voiceProfile draft's content, or null when it isn't one or doesn't parse. */
export function voiceDraftOf(d: Draft): VoiceProfileDraft | null {
  if (d.targetType !== "voiceProfile") return null;
  try {
    const data = JSON.parse(d.content) as Partial<VoiceProfileDraft>;
    return {
      traits: Array.isArray(data.traits) ? data.traits : [],
      channels: Array.isArray(data.channels) ? data.channels : [],
      digits: data.digits === "arabic_indic" ? "arabic_indic" : "western",
      terms: Array.isArray(data.terms) ? data.terms : [],
    };
  } catch {
    return null;
  }
}

const same = (a: string | undefined, b: string | undefined) =>
  !!a && !!b && a.trim().toLocaleLowerCase() === b.trim().toLocaleLowerCase();

/** The draft's key terms the brand doesn't already have (same English or Arabic word). */
export function newTerms(have: KeyTerm[], proposed: Omit<KeyTerm, "id">[]) {
  return proposed.filter((t) => !have.some((h) => same(h.say, t.say) || same(h.sayAr, t.sayAr)));
}
