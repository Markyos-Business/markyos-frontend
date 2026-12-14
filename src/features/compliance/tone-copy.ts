/**
 * The quick tone check's words (Check page, "Tone check" tab). One shape in
 * both languages; tone-copy.test.ts holds them to it.
 */
export type ToneLabel = "on_brand" | "close" | "off_brand";
export type ToneFlagKind = "trait" | "register" | "term" | "clarity";
export type WritingMode = "quick" | "deep" | "rewrite" | "translate";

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
  mode: string;
  modes: Record<WritingMode, string>;
  run: Record<WritingMode, string>;
  into: string;
  languages: { en: string; ar: string };
  summary: string;
  rewrite: string;
  translation: string;
  changes: string;
  copy: string;
  stillAvoided: (words: string) => string;
  /** A kept word and what the brand writes instead. */
  swap: (word: string, instead: string) => string;
  writingLeft: (left: number, limit: number) => string;
};

const en: ToneCopy = {
  tab: "Tone check",
  title: "Tone check",
  description:
    "Paste a caption, an email or a page. Nabeeh reads it against this brand's voice, trait by trait, says how close it is and marks what to change.",
  noVoice: "Add voice traits under Strategy → Personality & tone first: the check compares the writing with them.",
  checkingAgainst: "Checking against:",
  text: "Writing to check",
  textHint: "Up to 4,000 characters, in Arabic, English or both.",
  placeholder: "Paste the writing here…",
  channel: "Channel",
  anyChannel: "Any channel",
  check: "Check tone",
  left: (left, limit) => `${left} of ${limit} checks left this month`,
  score: "Result",
  labels: { on_brand: "On brand", close: "Close", off_brand: "Off brand" },
  traits: "By trait",
  flags: "What to change",
  noFlags: "Nothing to change. This reads like the brand.",
  kinds: { trait: "Voice", register: "Register", term: "Word to avoid", clarity: "Clarity" },
  suggestion: "Try:",
  avoidedWord: (word) => `The term base says not to write “${word}”.`,
  quote: (text) => `“${text}”`,
  privacy: "The writing isn't saved. A quick check uses one of the month's quick tone checks; a deep check, rewrite or translation uses one writing task.",
  mode: "Task",
  modes: { quick: "Quick check", deep: "Deep check", rewrite: "Rewrite", translate: "Translate" },
  run: { quick: "Check tone", deep: "Run deep check", rewrite: "Rewrite in brand voice", translate: "Translate" },
  into: "Into",
  languages: { en: "English", ar: "Arabic" },
  summary: "What to fix first",
  rewrite: "Rewrite",
  translation: "Translation",
  changes: "What changed",
  copy: "Copy",
  stillAvoided: (words) => `Still uses a word the brand avoids: ${words}. Edit it before you use this.`,
  swap: (word, instead) => `${word} (write ${instead})`,
  writingLeft: (left, limit) => `${left} of ${limit} writing tasks left this month`,
};

const ar: ToneCopy = {
  tab: "فحص النبرة",
  title: "فحص النبرة",
  description: "الصق منشورًا أو رسالة أو صفحة، ويقرؤها نبيه مقابل صوت هذه العلامة سمةً سمة، ويبيّن مدى قربها منه، ويحدّد ما ينبغي تغييره.",
  noVoice: "أضف سمات الصوت أولًا من الاستراتيجية ← الشخصية والنبرة، فالفحص يقارن النص بها.",
  checkingAgainst: "يفحص مقابل:",
  text: "النص المراد فحصه",
  textHint: "حتى 4,000 حرف، بالعربية أو الإنجليزية أو كلتيهما.",
  placeholder: "الصق النص هنا…",
  channel: "القناة",
  anyChannel: "أي قناة",
  check: "افحص النبرة",
  left: (left, limit) => `بقي ${left} من ${limit} فحصًا هذا الشهر`,
  score: "النتيجة",
  labels: { on_brand: "مطابق للعلامة", close: "قريب", off_brand: "بعيد عن العلامة" },
  traits: "حسب السمة",
  flags: "ما ينبغي تغييره",
  noFlags: "لا شيء يحتاج إلى تغيير. النص يشبه العلامة.",
  kinds: { trait: "الصوت", register: "المستوى اللغوي", term: "كلمة تتجنّبها العلامة", clarity: "الوضوح" },
  suggestion: "جرّب:",
  avoidedWord: (word) => `قاموس المصطلحات يقول: لا تكتب «\u2068${word}\u2069».`,
  quote: (text) => `«\u2068${text}\u2069»`,
  privacy: "لا يُحفظ النص. يستخدم الفحص السريع واحدًا من فحوص النبرة السريعة لهذا الشهر، ويستخدم الفحص المعمّق وإعادة الصياغة والترجمة مهمة كتابة واحدة.",
  mode: "المهمة",
  modes: { quick: "فحص سريع", deep: "فحص معمّق", rewrite: "إعادة صياغة", translate: "ترجمة" },
  run: { quick: "افحص النبرة", deep: "ابدأ الفحص المعمّق", rewrite: "أعد الصياغة بصوت العلامة", translate: "ترجم" },
  into: "إلى",
  languages: { en: "الإنجليزية", ar: "العربية" },
  summary: "ما يُصلح أولًا",
  rewrite: "إعادة الصياغة",
  translation: "الترجمة",
  changes: "ما الذي تغيّر",
  copy: "نسخ",
  stillAvoided: (words) => `ما زال النص يستخدم كلمة تتجنّبها العلامة: «\u2068${words}\u2069». عدّلها قبل الاستخدام.`,
  swap: (word, instead) => `${word} (اكتب: ${instead})`,
  writingLeft: (left, limit) => `بقي ${left} من ${limit} مهمة كتابة هذا الشهر`,
};

export const toneCopy = (isAr: boolean): ToneCopy => (isAr ? ar : en);
