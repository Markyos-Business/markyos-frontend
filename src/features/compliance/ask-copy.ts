/**
 * Ask the Brand's words (Check page, "Ask the Brand" tab). One shape in both
 * languages; ask-copy.test.ts holds them to it.
 */
type AskCopy = {
  tab: string;
  title: string;
  description: string;
  question: string;
  hint: string;
  placeholder: string;
  ask: string;
  left: (left: number, limit: number) => string;
  answer: string;
  from: string;
  notFound: string;
  notFoundBody: string;
  /** No question added: one like it is already open, or the search didn't reach every section. */
  notFoundNoGap: string;
  deleteGap: string;
  writeAnswer: string;
  answerTitle: string;
  answerLabel: string;
  answerHint: string;
  answerSave: string;
  answerEmpty: string;
  answered: string;
  deleteTitle: (question: string) => string;
  deleteBody: string;
  deleted: string;
  gaps: string;
  gapsHint: string;
  noGaps: string;
  askedBy: (who: string, date: string) => string;
  gapActions: (question: string) => string;
  markAnswered: string;
  marked: string;
  privacy: string;
};

const en: AskCopy = {
  tab: "Ask the Brand",
  title: "Ask the Brand",
  description: "Ask anything about this brand. The answer comes only from what the brand has written down, with each point showing where it comes from.",
  question: "Your question",
  hint: "Up to 500 characters, in Arabic or English.",
  placeholder: "Which colour do we use for buttons?",
  ask: "Ask",
  left: (left, limit) => `${left} of ${limit} questions left this month`,
  answer: "Answer",
  from: "From",
  notFound: "Not written down yet",
  notFoundBody: "The brand doesn't answer this yet. The question is on the list for whoever looks after the brand.",
  notFoundNoGap: "The brand doesn't answer this yet.",
  deleteGap: "Delete",
  writeAnswer: "Write answer",
  answerTitle: "Write the answer",
  answerLabel: "Answer",
  answerHint: "In the brand's own words. Saved as an answered question that Ask, Nabeeh and the AI Connector cite.",
  answerSave: "Save answer",
  answerEmpty: "Write the answer first.",
  answered: "Answer saved. The brand answers this now.",
  deleteTitle: (q) => `Delete “${q}”?`,
  deleteBody: "It comes off the list. Use this for a repeat, or a question the brand already answers.",
  deleted: "Question deleted.",
  gaps: "Questions the brand doesn't answer yet",
  gapsHint: "Asked by the team and not answered by the brand's strategy or identity. Write the answer here and Ask, Nabeeh and the AI Connector use it from then on, or mark it answered once the brand covers it elsewhere.",
  noGaps: "No open questions.",
  askedBy: (who, date) => `${who}, ${date}`,
  gapActions: (q) => `Question actions: ${q}`,
  markAnswered: "Mark answered",
  marked: "Marked answered.",
  privacy: "Answers aren't saved. Each question uses one of the month's Ask the Brand questions.",
};

const ar: AskCopy = {
  tab: "اسأل علامتك",
  title: "اسأل علامتك",
  description: "اسأل أي شيء عن هذه العلامة. تأتي الإجابة فقط مما كتبته العلامة، وتُظهر كل نقطة مصدرها.",
  question: "سؤالك",
  hint: "حتى 500 حرف، بالعربية أو الإنجليزية.",
  placeholder: "ما اللون الذي نستخدمه للأزرار؟",
  ask: "اسأل",
  left: (left, limit) => `بقي ${left} من ${limit} سؤالًا هذا الشهر`,
  answer: "الإجابة",
  from: "المصدر",
  notFound: "لم يُكتب بعد",
  notFoundBody: "لا تجيب العلامة عن هذا بعد. السؤال في قائمة من يرعى العلامة.",
  notFoundNoGap: "لا تجيب العلامة عن هذا بعد.",
  deleteGap: "حذف",
  writeAnswer: "اكتب الإجابة",
  answerTitle: "اكتب الإجابة",
  answerLabel: "الإجابة",
  answerHint: "بكلمات العلامة نفسها. تُحفظ سؤالًا مُجابًا يستشهد به «اسأل علامتك» ونبيه وموصّل الذكاء الاصطناعي.",
  answerSave: "حفظ الإجابة",
  answerEmpty: "اكتب الإجابة أولًا.",
  answered: "حُفظت الإجابة. صارت العلامة تجيب عن هذا.",
  deleteTitle: (q) => `حذف «⁨${q}⁩»؟`,
  deleteBody: "يُزال من القائمة. استخدمه لسؤال مكرر، أو لسؤال تجيب عنه العلامة بالفعل.",
  deleted: "حُذف السؤال.",
  gaps: "أسئلة لا تجيب عنها العلامة بعد",
  gapsHint: "طرحها الفريق ولم تجب عنها استراتيجية العلامة أو هويتها. اكتب الإجابة هنا فيستخدمها «اسأل علامتك» ونبيه وموصّل الذكاء الاصطناعي من بعدها، أو علّم السؤال بأنه أُجيب حين تغطيه العلامة في مكان آخر.",
  noGaps: "لا أسئلة مفتوحة.",
  askedBy: (who, date) => `⁨${who}⁩، ${date}`,
  gapActions: (q) => `إجراءات السؤال: ⁨${q}⁩`,
  markAnswered: "علّمه بأنه أُجيب",
  marked: "عُلّم بأنه أُجيب.",
  privacy: "لا تُحفظ الإجابات. يستخدم كل سؤال واحدًا من أسئلة «اسأل علامتك» لهذا الشهر.",
};

export const askCopy = (isAr: boolean): AskCopy => (isAr ? ar : en);
