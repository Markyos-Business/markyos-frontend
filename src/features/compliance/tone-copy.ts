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
  /** The verdict line when the server leaves it to the app. */
  verdictFallback: Record<ToneLabel, string>;
  /** A trait's own label (the verdict's labels read as instructions). */
  traitLabels: Record<ToneLabel, string>;
  severity: Record<"high" | "medium" | "low", string>;
  yourText: string;
  yourTextHint: string;
  /** A highlighted sentence's accessible name. */
  sentenceNotes: (n: number) => string;
  breaks: string;
  ruleTerm: (word: string, instead: string) => string;
  ruleTrait: (trait: string) => string;
  notLike: (example: string) => string;
  ruleRegister: (channel: string, register: string) => string;
  ruleRegisterAny: string;
  ruleClarity: string;
  rewriteLabel: string;
  replace: string;
  textChanged: string;
  allHandled: string;
  showAll: string;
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
  labels: { on_brand: "On brand", close: "Needs edits", off_brand: "Off brand" },
  traits: "By trait",
  flags: "What to change",
  noFlags: "Nothing to change. This reads like the brand.",
  kinds: { trait: "Voice", register: "Register", term: "Word to avoid", clarity: "Clarity" },
  suggestion: "Try:",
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
  verdictFallback: {
    on_brand: "Reads like the brand. Nothing to change.",
    close: "Some sentences need edits. The notes below show where.",
    off_brand: "Most of this doesn't sound like the brand. Start with the notes at the top.",
  },
  traitLabels: { on_brand: "On brand", close: "Close", off_brand: "Off brand" },
  severity: { high: "Fix first", medium: "Should fix", low: "Minor" },
  yourText: "Your text",
  yourTextHint: "Highlighted sentences have notes. Select one to see them.",
  sentenceNotes: (n) => `${n} ${n === 1 ? "note" : "notes"} on this sentence`,
  breaks: "Breaks:",
  ruleTerm: (word, instead) => (instead ? `Glossary: write “${instead}”, not “${word}”.` : `Glossary: don't write “${word}”.`),
  ruleTrait: (trait) => `Voice trait “${trait}”.`,
  notLike: (example) => `Not like: “${example}”`,
  ruleRegister: (channel, register) => `Register for ${channel}: ${register}.`,
  ruleRegisterAny: "The register the brand writes in.",
  ruleClarity: "Clarity, not a brand rule: a reader may stumble here.",
  rewriteLabel: "Suggested rewrite",
  replace: "Replace",
  textChanged: "The text changed since the check. Check again to update the notes.",
  allHandled: "Every note is handled. Check again to confirm it's on brand.",
  showAll: "Show all notes",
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
  labels: { on_brand: "مطابق", close: "يحتاج تعديل", off_brand: "بعيد عن نبرتكم" },
  traits: "حسب السمة",
  flags: "ما ينبغي تغييره",
  noFlags: "لا شيء يحتاج إلى تغيير. النص يشبه العلامة.",
  kinds: { trait: "الصوت", register: "المستوى اللغوي", term: "كلمة تتجنّبها العلامة", clarity: "الوضوح" },
  suggestion: "جرّب:",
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
  verdictFallback: {
    on_brand: "يشبه نبرة العلامة، ولا شيء يحتاج إلى تغيير.",
    close: "بعض الجمل تحتاج تعديلًا، والملاحظات أدناه تبيّن مواضعها.",
    off_brand: "معظم النص لا يشبه نبرة العلامة. ابدأ بالملاحظات في الأعلى.",
  },
  traitLabels: { on_brand: "مطابق للعلامة", close: "قريب", off_brand: "بعيد عن العلامة" },
  severity: { high: "أصلحه أولًا", medium: "يُستحسن إصلاحه", low: "ملاحظة بسيطة" },
  yourText: "نصّك",
  yourTextHint: "الجمل المظلّلة عليها ملاحظات. اختر جملة لترى ملاحظاتها.",
  sentenceNotes: (n) => (n === 1 ? "ملاحظة واحدة على هذه الجملة" : n === 2 ? "ملاحظتان على هذه الجملة" : `${n} ملاحظات على هذه الجملة`),
  breaks: "يخالف:",
  ruleTerm: (word, instead) =>
    instead ? `قاموس المصطلحات: اكتب «\u2068${instead}\u2069» لا «\u2068${word}\u2069».` : `قاموس المصطلحات: لا تكتب «\u2068${word}\u2069».`,
  ruleTrait: (trait) => `سمة الصوت «\u2068${trait}\u2069».`,
  notLike: (example) => `لا تكتب مثل: «\u2068${example}\u2069»`,
  ruleRegister: (channel, register) => `المستوى اللغوي في ${channel}: ${register}.`,
  ruleRegisterAny: "المستوى اللغوي الذي تكتب به العلامة.",
  ruleClarity: "الوضوح، وليست قاعدة للعلامة: قد يتعثّر القارئ هنا.",
  rewriteLabel: "صياغة مقترحة",
  replace: "استبدال",
  textChanged: "تغيّر النص بعد الفحص. افحصه من جديد لتحديث الملاحظات.",
  allHandled: "عولجت كل الملاحظات. افحص النص من جديد للتأكد من مطابقته.",
  showAll: "اعرض كل الملاحظات",
};

export const toneCopy = (isAr: boolean): ToneCopy => (isAr ? ar : en);
