/*
 * Check words added since 22 Nov 2026, as keys in both languages. The rest
 * of the feature still writes inline `isAr ? … : …`; new strings go here.
 */
const en = {
  linter: {
    writing: "Your writing",
    language: "Draft language",
    languages: { ar: "Arabic copy", en: "English copy" },
    onDevice: "Runs on your device, nothing is sent",
    box: { ar: "Arabic draft", en: "English draft" },
    placeholder: { ar: "الصق النسخة العربية هنا.", en: "Paste the English draft: a headline, a caption, a product line." },
    against: "Checking against:",
    noTraits: "No voice traits yet, so only the general rules run. Add traits in Strategy, under Personality and tone, to check this brand's own voice.",
    count: (words: number, characters: number) => `${words} words · ${characters} characters`,
    fixAll: "Fix automatically",
    nothingToFix: "Nothing here can be fixed automatically.",
    fix: "Fix",
    result: "Result",
    waiting: "Write or paste a draft. What the rules find shows here as you type.",
    verdicts: { on: "On brand", close: "Close to the brand", off: "Off brand" },
    parity: "Arabic and English differ",
    clean: { title: "Nothing flagged", body: "This copy follows the brand's rules." },
    empty: { ar: "Nothing written in Arabic yet.", en: "Nothing written in English yet." },
    otherLanguage: (n: number, lang: "en" | "ar") => `${n} more in the ${lang === "ar" ? "Arabic" : "English"} draft, counted in the score.`,
  },
  history: {
    title: "Saved checks",
    empty: "No checks saved yet. Save a check and its score is kept here.",
    failed: "The saved checks couldn't be loaded.",
    retry: "Try again",
    clean: "Nothing flagged",
    languages: { en: "English", ar: "Arabic", both: "English and Arabic" },
  },
  save: {
    score: "Score",
    scoreOf: (n: number) => `${n} / 100`,
    button: "Save this check",
    saved: "Check saved. It counts towards this month's voice on the brand home.",
    failed: "The check couldn't be saved. Try again.",
    privacy:
      "Every rule here is plain: a phrase matches or it doesn't. The check runs on your device and what you type is never sent. Saving a check keeps only its score, its most common note and the date.",
  },
};

type ComplianceCopy = typeof en;

const ar: ComplianceCopy = {
  linter: {
    writing: "نصّك",
    language: "لغة المسودة",
    languages: { ar: "نص عربي", en: "نص إنجليزي" },
    onDevice: "يعمل على جهازك بدون إرسال خارجي",
    box: { ar: "المسودة العربية", en: "المسودة الإنجليزية" },
    placeholder: { ar: "الصق النسخة العربية هنا.", en: "Paste the English draft: a headline, a caption, a product line." },
    against: "معايير الفحص:",
    noTraits: "لم تُضف سمات نبرة بعد، فتعمل القواعد العامة فقط. أضف السمات في الاستراتيجية ضمن الشخصية والنبرة لفحص صوت هذه العلامة.",
    count: (words, characters) => `${words} كلمة · ${characters} حرفًا`,
    fixAll: "تصحيح تلقائي",
    nothingToFix: "لا شيء هنا يمكن تصحيحه تلقائيًا.",
    fix: "أصلحها",
    result: "النتيجة",
    waiting: "اكتب مسودة أو الصقها، وتظهر ملاحظات القواعد هنا أثناء الكتابة.",
    verdicts: { on: "متوافق مع الهوية", close: "قريب من الهوية", off: "خارج الهوية" },
    parity: "اختلاف بين العربية والإنجليزية",
    clean: { title: "لا ملاحظات", body: "النص مطابق لقواعد هذه العلامة." },
    empty: { ar: "لم يُكتب نص عربي بعد.", en: "لم يُكتب نص إنجليزي بعد." },
    otherLanguage: (n, lang) => `${n} ملاحظات أخرى في المسودة ${lang === "ar" ? "العربية" : "الإنجليزية"}، وتُحتسب في الدرجة.`,
  },
  history: {
    title: "سجل الفحوصات المحفوظة",
    empty: "لا فحوصات محفوظة بعد. احفظ فحصًا وتبقى درجته هنا.",
    failed: "تعذّر تحميل الفحوصات المحفوظة.",
    retry: "إعادة المحاولة",
    clean: "لا ملاحظات",
    languages: { en: "الإنجليزية", ar: "العربية", both: "العربية والإنجليزية" },
  },
  save: {
    score: "الدرجة",
    scoreOf: (n: number) => `${n} / 100`,
    button: "حفظ هذا الفحص",
    saved: "تم حفظ الفحص. يُحتسب في نبرة هذا الشهر على الصفحة الرئيسية للعلامة.",
    failed: "تعذّر حفظ الفحص. أعد المحاولة.",
    privacy:
      "كل قاعدة هنا واضحة: إما أن تتطابق العبارة أو لا. يجري الفحص على جهازك ولا يُرسل ما تكتبه أبدًا. حفظ الفحص يحتفظ بدرجته وأكثر ملاحظة تكررت والتاريخ فقط.",
  },
};

export const complianceCopy = (isAr: boolean): ComplianceCopy => (isAr ? ar : en);
