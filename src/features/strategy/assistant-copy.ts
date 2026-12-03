/**
 * The strategy assistant's words (Strategy page, under each section). One
 * shape in both languages; assistant-copy.test.ts holds them to it.
 */
type AssistantCopy = {
  title: string;
  hint: string;
  start: string;
  message: string;
  placeholder: string;
  send: string;
  startOver: string;
  left: (left: number, limit: number) => string;
  you: string;
  assistant: string;
  from: string;
  thinking: string;
  savedTo: (field: string) => string;
  suggested: (field: string) => string;
  openDrafts: string;
  fields: Record<string, string>;
  privacy: string;
};

const en: AssistantCopy = {
  title: "Strategy assistant",
  hint: "Think this section through with Brand Brain. It reads your strategy and identity, asks before it tells, and the decision stays yours. Ask it to write a field and the text goes to Drafts.",
  start: "Talk it through",
  message: "Your message",
  placeholder: "Is our purpose specific enough?",
  send: "Send",
  startOver: "Start over",
  left: (left, limit) => `${left} of ${limit} messages left this month`,
  you: "You",
  assistant: "Brand Brain",
  from: "From",
  thinking: "Thinking…",
  savedTo: (field) => `Suggested text for ${field} is waiting in Drafts.`,
  suggested: (field) => `Suggested ${field}`,
  openDrafts: "Open Drafts",
  fields: {
    purpose: "Purpose",
    vision: "Vision",
    mission: "Mission",
    targetAudienceSummary: "Target audience",
    positioningStatement: "Brand positioning",
    uvp: "Unique value proposition",
  },
  privacy: "The conversation isn't saved; it clears when you leave the section. Each message uses one of the month's strategy assistant messages.",
};

const ar: AssistantCopy = {
  title: "المساعد الاستراتيجي",
  hint: "فكّر في هذا القسم مع عقل العلامة. يقرأ استراتيجيتك وهويتك، ويسأل قبل أن يقول، والقرار لك. اطلب منه أن يكتب حقلاً، فيذهب النص إلى المسودات.",
  start: "ناقش القسم",
  message: "رسالتك",
  placeholder: "هل غايتنا محددة بما يكفي؟",
  send: "أرسل",
  startOver: "ابدأ من جديد",
  left: (left, limit) => `بقي ${left} من ${limit} رسالة هذا الشهر`,
  you: "أنت",
  assistant: "عقل العلامة",
  from: "من",
  thinking: "يفكّر…",
  savedTo: (field) => `نص مقترح لـ«${field}» ينتظرك في المسودات.`,
  suggested: (field) => `اقتراح لـ«${field}»`,
  openDrafts: "افتح المسودات",
  fields: {
    purpose: "الغاية",
    vision: "الرؤية",
    mission: "الرسالة",
    targetAudienceSummary: "الجمهور المستهدف",
    positioningStatement: "تموضع العلامة",
    uvp: "عرض القيمة الفريد",
  },
  privacy: "لا تُحفظ المحادثة، وتُمسح حين تغادر القسم. كل رسالة تستخدم واحدة من رسائل المساعد الاستراتيجي لهذا الشهر.",
};

export const assistantCopy = (isAr: boolean) => (isAr ? ar : en);

/** A field's name in the copy's language, with "(Arabic)" / "(بالعربية)" for the Arabic copy. */
export function fieldName(isAr: boolean, field: string, language: "en" | "ar") {
  const name = assistantCopy(isAr).fields[field] ?? field;
  if (language !== "ar") return name;
  return isAr ? `${name} (بالعربية)` : `${name} (Arabic)`;
}
