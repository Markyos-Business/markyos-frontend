/**
 * The strategy task's words (onboarding card, comment of 1 Dec 2026): Nabeeh
 * reads the strategy a founder has and asks about the gaps, or interviews
 * them. Arabic written first. Topic keys match apps/ai/interview.py.
 */
import { plural } from "@/lib/i18n/plural";
import type { Lang } from "@/types";
import { pick } from "./copy";

type T = { en: string; ar: string };
const t = (en: string, ar: string): T => ({ en, ar });

/** What each topic is about, as the list of what's missing says it. */
export const TOPICS: Record<string, T> = {
  purpose: t("Why the company exists", "سبب وجود الشركة"),
  mission: t("What you do, and for whom", "ماذا تقدمون ولمن"),
  audience: t("Your customer", "عميلكم"),
  difference: t("What sets you apart", "ما يميّزكم"),
  values: t("Your values", "قيمكم"),
  direction: t("Where you're heading", "إلى أين تتجهون"),
  voice: t("How the brand speaks", "كيف تتحدث العلامة"),
  competitors: t("Your competitors", "منافسوكم"),
};

const questions = (n: number): T =>
  t(plural("en", n, { one: "{n} question", other: "{n} questions" }), plural("ar", n, { one: "سؤال واحد", two: "سؤالان", few: "{n} أسئلة", many: "{n} سؤالًا", other: "{n} سؤال" }));

export const STRATEGY_COPY = {
  page: t("Brand strategy", "استراتيجية العلامة"),
  // The two ways in
  chooseTitle: t("Do you have a strategy already?", "هل لديك استراتيجية جاهزة؟"),
  chooseSub: t("Nabeeh starts from what you have.", "يبدأ نبيه مما لديك."),
  haveFile: t("Yes, I have a file", "نعم، لدي ملف"),
  haveFileLine: t("Nabeeh reads it, then asks only about what's missing.", "يقرؤه نبيه، ثم يسأل عمّا ينقصه فقط."),
  haveNone: t("Not yet", "ليس بعد"),
  haveNoneLine: t("Nabeeh asks you up to 10 questions, then writes a first draft.", "يسألك نبيه حتى 10 أسئلة، ثم يكتب مسودة أولى."),
  // The file
  fileTitle: t("Give Nabeeh your strategy", "أعطِ نبيه استراتيجيتك"),
  fileSub: t("Nabeeh puts its own words in the right places. You review everything before it's saved.", "يضع نبيه كلماتها نفسها في أماكنها المناسبة، وتراجع كل شيء قبل حفظه."),
  drop: t("Drop your strategy file here, or choose it", "أفلت ملف الاستراتيجية هنا أو اختره"),
  types: t("Word, PDF, Markdown or text", "Word أو PDF أو Markdown أو نص"),
  noFile: t("I don't have a file", "ليس لدي ملف"),
  // Before the questions
  introTitle: t("Hello, I'm Nabeeh", "مرحبًا، أنا نبيه"),
  introSub: t(
    "I'll ask about your company, one question at a time. Answer in your own words, in Arabic or English, then I'll write a first strategy for you to review.",
    "سأسألك عن شركتك، سؤالًا واحدًا في كل مرة. أجب بكلماتك، بالعربية أو الإنجليزية، ثم أكتب لك استراتيجية أولى تراجعها.",
  ),
  gapsTitle: t("I have a few questions left", "بقيت لدي أسئلة قليلة"),
  gapsSub: t("Your strategy already covers the rest. These are what I didn't find in it:", "استراتيجيتك تغطي الباقي. هذا ما لم أجده فيها:"),
  promises: {
    length: (n: number) => {
      const q = questions(n);
      return t(`Up to ${q.en}. Skip any of them.`, `${q.ar} كحد أقصى، ويمكنك تخطي أي سؤال.`);
    },
    leave: t("Leave whenever you like. Your answers are kept for when you come back.", "توقّف متى شئت. تبقى إجاباتك محفوظة حتى تعود."),
    private: t("Only you see your answers. Nothing goes into the strategy until you add it.", "لا يرى إجاباتك غيرك، ولا يُضاف شيء إلى الاستراتيجية إلا بموافقتك."),
  },
  start: t("Start the questions", "بدء الأسئلة"),
  haveAFile: t("I have a strategy file", "لدي ملف استراتيجية"),
  byHand: t("Write it by hand", "كتابتها يدويًا"),
  noNabeeh: t("Nabeeh isn't on the free plan. You can still write your strategy by hand.", "نبيه ليس ضمن الخطة المجانية. ما زال بإمكانك كتابة استراتيجيتك يدويًا."),
  // The chat
  chatTitle: t("Your talk with Nabeeh", "حديثك مع نبيه"),
  progress: (n: number, of: number) => t(`Question ${n} of ${of} at most`, `السؤال ${n} من ${of} كحد أقصى`),
  answer: t("Your answer", "إجابتك"),
  placeholder: t("Answer in your own words…", "أجب بكلماتك…"),
  send: t("Send", "إرسال"),
  skip: t("Skip this question", "تخطي هذا السؤال"),
  skipped: t("Skipped", "تم التخطي"),
  thinking: t("Nabeeh is thinking…", "نبيه يفكّر…"),
  you: t("You", "أنت"),
  nabeeh: t("Nabeeh", "نبيه"),
  count: (n: number, of: number) => t(`${n} of ${of} characters`, `${n} من ${of} حرف`),
  later: t("Finish later", "إكمال لاحقًا"),
  writeNow: t("Write it with what I've said", "اكتبها مما قلته"),
  writeConfirmTitle: t("Stop the questions here?", "هل نتوقف عن الأسئلة هنا؟"),
  writeConfirmBody: t("Nabeeh writes the strategy from your answers so far. You can answer what's left another time.", "يكتب نبيه الاستراتيجية من إجاباتك حتى الآن، ويمكنك الإجابة عن الباقي في وقت آخر."),
  writeConfirm: t("Write the strategy", "كتابة الاستراتيجية"),
  // The draft
  writing: t("Nabeeh is writing your strategy…", "نبيه يكتب استراتيجيتك…"),
  writingLine: t("This takes about half a minute.", "يستغرق هذا نحو نصف دقيقة."),
  readyTitle: t("Your first strategy is ready", "استراتيجيتك الأولى جاهزة"),
  readySub: (n: number) =>
    t(
      `Nabeeh wrote ${plural("en", n, { one: "{n} part", other: "{n} parts" })} from your answers. Review them and add what sounds right.`,
      `كتب نبيه ${plural("ar", n, { one: "جزءًا واحدًا", two: "جزأين", few: "{n} أجزاء", many: "{n} جزءًا", other: "{n} جزء" })} من إجاباتك. راجعها وأضف ما يناسبك.`,
    ),
  review: t("Review the strategy", "مراجعة الاستراتيجية"),
  again: t("Write it again", "كتابتها مجددًا"),
  allAnswered: t("That's everything I need", "هذا كل ما أحتاجه"),
  allAnsweredSub: t("Now Nabeeh can write your first strategy from what you said.", "الآن يستطيع نبيه كتابة استراتيجيتك الأولى مما قلته."),
  nothingTitle: t("There's nothing to write from yet", "لا يوجد ما نكتب منه بعد"),
  nothingSub: t("Every question was skipped. Start again when you're ready, or write the strategy by hand.", "تم تخطي كل الأسئلة. ابدأ مجددًا عندما تكون جاهزًا، أو اكتب الاستراتيجية يدويًا."),
  emptyDraft: t("Nabeeh couldn't find enough in your answers to write from. Start again with a little more detail, or write it by hand.", "لم يجد نبيه في إجاباتك ما يكفي للكتابة. ابدأ مجددًا بتفاصيل أكثر قليلًا، أو اكتبها يدويًا."),
  startAgain: t("Start again", "البدء مجددًا"),
  // Done
  doneTitle: t("Your strategy has begun", "بدأت استراتيجيتك"),
  doneSub: t("Everything stays editable on the Strategy page.", "كل شيء قابل للتعديل في صفحة الاستراتيجية."),
  fullTitle: t("Your strategy is complete", "استراتيجيتك مكتملة"),
  fullSub: t("Nabeeh has nothing left to ask.", "لم يبقَ لدى نبيه ما يسأل عنه."),
  stillMissing: t("Still to write:", "بقي أن تكتب:"),
  open: t("Open the strategy", "فتح الاستراتيجية"),
  answerRest: t("Answer the rest", "الإجابة عن الباقي"),
  // Errors
  loadFailed: t("Couldn't open your talk with Nabeeh. Try again.", "تعذّر فتح حديثك مع نبيه. حاول مرة أخرى."),
  sendFailed: t("Your answer didn't send. Try again.", "لم تُرسل إجابتك. حاول مرة أخرى."),
  writeFailed: t("Nabeeh couldn't write the strategy this time. Your answers are saved. Try again.", "لم يتمكن نبيه من كتابة الاستراتيجية هذه المرة. إجاباتك محفوظة. حاول مرة أخرى."),
  tooMany: t("You've had this month's interviews with Nabeeh. Write what's missing on the Strategy page, or ask Nabeeh in a chat.", "أجريت مقابلات هذا الشهر مع نبيه. اكتب ما ينقص في صفحة الاستراتيجية، أو اسأل نبيه في محادثة."),
  draftLimit: t("Nabeeh has written this one up as often as possible. Review it and edit the text in the strategy.", "كتب نبيه هذه الاستراتيجية بأقصى عدد ممكن من المرات. راجعها وعدّل النص في صفحة الاستراتيجية."),
  retry: t("Try again", "إعادة المحاولة"),
};

export type StrategyStart = "file" | "interview";

/** The two ways to start, as the wizard and the page itself offer them. */
export const strategyWays = (lang: Lang): { value: StrategyStart; label: string; hint: string; icon: string }[] => [
  { value: "file", label: pick(STRATEGY_COPY.haveFile, lang), hint: pick(STRATEGY_COPY.haveFileLine, lang), icon: "file-alt" },
  { value: "interview", label: pick(STRATEGY_COPY.haveNone, lang), hint: pick(STRATEGY_COPY.haveNoneLine, lang), icon: "forum" },
];
