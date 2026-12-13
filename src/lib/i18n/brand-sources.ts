/**
 * The names of the brand's own sources an AI answer cites ("S.purpose",
 * "S.value.v1.ar", "V.color.c2"), in the reader's language. The server sends
 * an English label beside each id; the app names it from the id so an Arabic
 * page never shows English source names (UX-D1, 3 Dec 2026).
 */
const NAMES: [prefix: string, en: string, ar: string][] = [
  ["S.positioning", "Positioning statement", "بيان التموضع"],
  ["S.uvp", "Unique value proposition", "عرض القيمة الفريد"],
  ["S.purpose", "Purpose", "الغاية"],
  ["S.mission", "Mission", "الرسالة"],
  ["S.vision", "Vision", "الرؤية"],
  ["S.audience", "Target audience", "الجمهور المستهدف"],
  ["S.value", "Core value", "قيمة جوهرية"],
  ["S.voice", "Voice trait", "سمة صوت"],
  ["S.persona", "Persona", "شخصية مستهدفة"],
  ["S.term", "Term base", "قاموس المصطلحات"],
  ["S.objective", "Objective", "هدف"],
  ["S.competitor", "Competitor", "منافس"],
  ["S.option", "Positioning option", "خيار تموضع"],
  ["S.answer", "Answered question", "سؤال مُجاب"],
  ["S.channel", "Channel register", "مستوى اللغة في القناة"],
  ["V.tagline", "Tagline", "الشعار اللفظي"],
  ["V.color", "Colour", "لون"],
  ["V.type.latin", "Typeface (Latin)", "الخط اللاتيني"],
  ["V.type.arabic", "Typeface (Arabic)", "الخط العربي"],
  ["V.logo", "Logo usage", "استخدام الشعار"],
  ["A.snapshot", "Analysis · Snapshot", "التحليل · لمحة"],
  ["A.goals", "Analysis · Goals", "التحليل · الأهداف"],
  ["A.audience", "Analysis · Audience", "التحليل · الجمهور"],
  ["A.market", "Analysis · Market", "التحليل · السوق"],
  ["A.personality", "Analysis · Personality", "التحليل · الشخصية"],
  ["A.tensions", "Analysis · Tensions", "التحليل · التوترات"],
  ["A.gaps", "Analysis · Gaps", "التحليل · الفجوات"],
  ["A.routes", "Analysis · Routes", "التحليل · المسارات"],
  ["A.creative", "Analysis · Creative", "التحليل · الاتجاه الإبداعي"],
  ["A.constraints", "Analysis · Constraints", "التحليل · القيود"],
  ["B.stage", "Stage", "المرحلة"],
  ["B.guideline", "Guideline site", "موقع الدليل"],
  ["B.assets", "Assets", "الأصول"],
  ["B.moodboards", "Moodboards", "لوحات الإلهام"],
  ["B.overview", "Overview document", "مستند النظرة العامة"],
  ["B.industry", "Industry", "القطاع"],
  ["B.founded", "Founded", "سنة التأسيس"],
  ["B.handoff", "Hand-off", "التسليم"],
  ["M", "Moodboard", "لوحة الإلهام"],
  ["D", "Department", "القسم"],
];

// Discovery sources are numbered per brand (F1.Q3, C2.T4), so they're named by kind.
const NUMBERED: [pattern: RegExp, en: string, ar: string][] = [
  [/^F\d+\.Q(\d+)$/, "Questionnaire · Q$1", "الاستبيان · س$1"],
  [/^C\d+\..+$/, "Call notes", "ملاحظات المكالمة"],
];

/** The source's name, or `fallback` (the server's label) for an id this list doesn't know. */
export function sourceName(id: string, isAr: boolean, fallback = id): string {
  const arabicText = id.endsWith(".ar");
  const base = arabicText ? id.slice(0, -3) : id;
  const hit = NAMES.find(([prefix]) => base === prefix || base.startsWith(`${prefix}.`));
  if (!hit) {
    const numbered = NUMBERED.find(([pattern]) => pattern.test(id));
    return numbered ? id.replace(numbered[0], isAr ? numbered[2] : numbered[1]) : fallback;
  }
  const name = isAr ? hit[2] : hit[1];
  if (!arabicText) return name;
  return isAr ? `${name} (بالعربية)` : `${name} (Arabic)`;
}
