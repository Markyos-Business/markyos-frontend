/**
 * The quick tone check's words (Check page, "Tone check" tab). One shape in
 * both languages; tone-copy.test.ts holds them to it.
 */
export type ToneLabel = "on_brand" | "close" | "off_brand";
export type ToneFlagKind = "trait" | "register" | "term" | "clarity";

type ToneCopy = {
  tab: string;
  title: string;
  description: string;
  noVoice: string;
  checkingAgainst: string;
  text: string;
  textHint: string;
  placeholder: string;
  channel: string;
  anyChannel: string;
  check: string;
  left: (left: number, limit: number) => string;
  score: string;
  labels: Record<ToneLabel, string>;
  traits: string;
  flags: string;
  noFlags: string;
  kinds: Record<ToneFlagKind, string>;
  suggestion: string;
  avoidedWord: (word: string) => string;
  quote: (text: string) => string;
  privacy: string;
};

const en: ToneCopy = {
  tab: "Tone check",
  title: "Tone check",
  description:
    "Paste a caption, an email or a page. The Brand Brain scores it against this brand's voice, trait by trait, and marks what to change.",
  noVoice: "Add voice traits under Strategy → Personality & tone first: the check compares the writing with them.",
  checkingAgainst: "Checking against:",
  text: "Writing to check",
  textHint: "Up to 4,000 characters, in Arabic, English or both.",
  placeholder: "Paste the writing here…",
  channel: "Channel",
  anyChannel: "Any channel",
  check: "Check tone",
  left: (left, limit) => `${left} of ${limit} checks left this month`,
  score: "Score",
  labels: { on_brand: "On brand", close: "Close", off_brand: "Off brand" },
  traits: "By trait",
  flags: "What to change",
  noFlags: "Nothing to change. This reads like the brand.",
  kinds: { trait: "Voice", register: "Register", term: "Word to avoid", clarity: "Clarity" },
  suggestion: "Try:",
  avoidedWord: (word) => `A word the brand avoids: ${word}.`,
  quote: (text) => `“${text}”`,
  privacy: "The writing isn't saved. Each check uses one of the month's quick tone checks.",
};

const ar: ToneCopy = {
  tab: "فحص النبرة",
  title: "فحص النبرة",
  description: "الصق منشورًا أو رسالة أو صفحة، ويقيّمها عقل العلامة مقابل صوت هذه العلامة سمةً سمة، ويحدّد ما ينبغي تغييره.",
  noVoice: "أضف سمات الصوت أولًا من الاستراتيجية ← الشخصية والنبرة، فالفحص يقارن النص بها.",
  checkingAgainst: "يفحص مقابل:",
  text: "النص المراد فحصه",
  textHint: "حتى 4,000 حرف، بالعربية أو الإنجليزية أو كلتيهما.",
  placeholder: "الصق النص هنا…",
  channel: "القناة",
  anyChannel: "أي قناة",
  check: "افحص النبرة",
  left: (left, limit) => `بقي ${left} من ${limit} فحصًا هذا الشهر`,
  score: "التقييم",
  labels: { on_brand: "مطابق للعلامة", close: "قريب", off_brand: "بعيد عن العلامة" },
  traits: "حسب السمة",
  flags: "ما ينبغي تغييره",
  noFlags: "لا شيء يحتاج إلى تغيير. النص يشبه العلامة.",
  kinds: { trait: "الصوت", register: "المستوى اللغوي", term: "كلمة تتجنّبها العلامة", clarity: "الوضوح" },
  suggestion: "جرّب:",
  avoidedWord: (word) => `كلمة تتجنّبها العلامة: «\u2068${word}\u2069».`,
  quote: (text) => `«\u2068${text}\u2069»`,
  privacy: "لا يُحفظ النص. يستخدم كل فحص واحدًا من فحوص النبرة السريعة لهذا الشهر.",
};

export const toneCopy = (isAr: boolean): ToneCopy => (isAr ? ar : en);
