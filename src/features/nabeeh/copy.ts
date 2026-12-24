import { SHOW_MOODBOARD } from "@/lib/data/brandNavigation";
/**
 * The Nabeeh panel's words. One shape in both languages; copy.test.ts holds
 * them to it.
 */
type Starter = { key: "summary" | "gaps" | "tagline" | "page"; label: string; prompt: string };

type NabeehCopy = {
  /** Under a reply when the person asked to fill Strategy from a file (14 Dec 2026). */
  fillStrategy: string;
  fillStrategyHint: (file: string) => string;
  fillStrategyFrom: (file: string) => string;
  /** Under a reply that wrote a Strategy field into Drafts (24 Dec 2026). */
  wroteField: (field: string) => string;
  openDrafts: string;
  title: string;
  open: string;
  close: string;
  openPage: string;
  notAvailable: string;
  newChat: string;
  history: string;
  back: string;
  greeting: (brand: string) => string;
  intro: string;
  starters: Starter[];
  message: string;
  placeholder: string;
  send: string;
  thinking: string;
  keys: string;
  removeFile: (name: string) => string;
  /** The hint under the box: the key, then what it does. */
  keysSend: [string, string];
  keysLine: [string, string];
  online: string;
  count: (current: number, max: number) => string;
  you: string;
  nabeeh: string;
  from: string;
  left: (left: number, limit: number) => string;
  /** The same, on the trial's smaller limit. */
  trialLeft: (left: number, limit: number) => string;
  privacy: string;
  noChats: string;
  untitled: string;
  chatActions: (title: string) => string;
  remove: string;
  removeTitle: string;
  removeBody: string;
  removed: string;
  attach: string;
  reading: string;
  ready: string;
  toSend: string;
  chatFiles: string;
  filesNote: string;
  fileType: string;
  fileEmpty: (name: string) => string;
  fileTooLong: (name: string) => string;
  tooManyFiles: string;
  fileUnreadable: (name: string) => string;
};

const en: NabeehCopy = {
  fillStrategy: "Review and add to Strategy",
  fillStrategyHint: (file) => `Reads ${file} into the Strategy fields for you to review. Uses one message.`,
  fillStrategyFrom: (file) => `Fill Strategy from ${file}`,
  wroteField: (field) => `${field} is waiting in Drafts. The Strategy changes only when you accept it.`,
  openDrafts: "Open Drafts",
  title: "Nabeeh",
  open: "Ask Nabeeh",
  close: "Close Nabeeh",
  openPage: "Open as a page",
  notAvailable: "Nabeeh is for the brand's owner and editors.",
  newChat: "New chat",
  history: "Past chats",
  back: "Back to the chat",
  greeting: (brand) => `How can I help with ${brand}?`,
  intro: `Nabeeh reads this brand's discovery, strategy, identity${SHOW_MOODBOARD ? ", moodboards" : ""} and departments, answers from them and shows its sources.`,
  starters: [
    { key: "summary", label: "Summarise this brand", prompt: "Summarise this brand in a few lines." },
    { key: "gaps", label: "What's missing from the strategy?", prompt: "What's missing or weak in this brand's strategy?" },
    { key: "tagline", label: "Write a tagline option", prompt: "Write three tagline options for this brand." },
    { key: "page", label: "Explain this page", prompt: "Explain what this page is for and what this brand has here so far." },
  ],
  message: "Message Nabeeh",
  placeholder: "Ask anything about this brand…",
  send: "Send",
  thinking: "Thinking…",
  keys: "Enter sends. Shift+Enter adds a line.",
  removeFile: (name) => `Remove ${name}`,
  keysSend: ["Enter", "to send"],
  keysLine: ["Shift + Enter", "for a new line"],
  online: "Online",
  count: (current, max) => `${current} of ${max} characters`,
  you: "You",
  nabeeh: "Nabeeh",
  from: "From",
  left: (left, limit) => `${left} of ${limit} Nabeeh answers left this month`,
  trialLeft: (left, limit) => `${left} of ${limit} Nabeeh answers left on your trial`,
  privacy: "Your chats are private to you and deleted 90 days after the last message. Each message uses one of the month's Nabeeh answers.",
  noChats: "No past chats on this brand yet.",
  untitled: "Chat",
  chatActions: (title) => `${title} actions`,
  remove: "Delete",
  removeTitle: "Delete this chat?",
  removeBody: "It can't be brought back.",
  removed: "Chat deleted",
  attach: "Attach a file",
  reading: "Reading…",
  ready: "Ready to send",
  toSend: "Files to send",
  chatFiles: "Files in this chat",
  filesNote: "PDF, Word, Markdown or text, up to 3 per chat. Only the text is sent; the file stays on your device.",
  fileType: "Attach a PDF, Word, Markdown or text file.",
  fileEmpty: (name) => `${name} has no text to read. A scanned PDF holds pictures of pages, not text.`,
  fileTooLong: (name) => `${name} is too long. Attach up to 40,000 characters (about 20 pages).`,
  tooManyFiles: "A chat holds up to 3 files.",
  fileUnreadable: (name) => `${name} couldn't be read. Try saving it again as PDF or text.`,
};

const ar: NabeehCopy = {
  fillStrategy: "راجع وأضف إلى الاستراتيجية",
  fillStrategyHint: (file) => `يقرأ ${file} في حقول الاستراتيجية لتراجعها. يستخدم رسالة واحدة.`,
  fillStrategyFrom: (file) => `املأ الاستراتيجية من ${file}`,
  wroteField: (field) => `${field} بانتظارك في المسودات. لا تتغير الاستراتيجية إلا عند قبولها.`,
  openDrafts: "افتح المسودات",
  title: "نبيه",
  open: "اسأل نبيه",
  close: "أغلق نبيه",
  openPage: "افتح في صفحة كاملة",
  notAvailable: "نبيه متاح لمالك العلامة ومحرريها.",
  newChat: "محادثة جديدة",
  history: "المحادثات السابقة",
  back: "عودة إلى المحادثة",
  greeting: (brand) => `كيف أساعدك في ${brand}؟`,
  intro: `يقرأ نبيه اكتشاف هذه العلامة واستراتيجيتها وهويتها${SHOW_MOODBOARD ? " ولوحات الإلهام" : ""} والأقسام، ويجيب منها ويذكر مصادره.`,
  starters: [
    { key: "summary", label: "لخّص هذه العلامة", prompt: "لخّص هذه العلامة في بضعة أسطر." },
    { key: "gaps", label: "ما الناقص في الاستراتيجية؟", prompt: "ما الناقص أو الضعيف في استراتيجية هذه العلامة؟" },
    { key: "tagline", label: "اكتب خياراً لشعار لفظي", prompt: "اكتب ثلاثة خيارات لشعار لفظي لهذه العلامة." },
    { key: "page", label: "اشرح هذه الصفحة", prompt: "اشرح الغرض من هذه الصفحة وما لدى هذه العلامة فيها حتى الآن." },
  ],
  message: "رسالة إلى نبيه",
  placeholder: "اسأل أي شيء عن هذه العلامة…",
  send: "أرسل",
  thinking: "يفكّر…",
  keys: "Enter للإرسال، وShift+Enter لسطر جديد.",
  removeFile: (name) => `إزالة ${name}`,
  keysSend: ["Enter", "للإرسال"],
  keysLine: ["Shift + Enter", "لسطر جديد"],
  online: "متصل",
  count: (current, max) => `${current} من ${max} حرفًا`,
  you: "أنت",
  nabeeh: "نبيه",
  from: "من",
  left: (left, limit) => `بقي ${left} من ${limit} إجابة من نبيه هذا الشهر`,
  trialLeft: (left, limit) => `بقي ${left} من ${limit} إجابة من نبيه في تجربتك`,
  privacy: "محادثاتك خاصة بك، وتُحذف بعد 90 يوماً من آخر رسالة. كل رسالة تستخدم إجابة واحدة من إجابات نبيه لهذا الشهر.",
  noChats: "لا محادثات سابقة في هذه العلامة بعد.",
  untitled: "محادثة",
  chatActions: (title) => `إجراءات ${title}`,
  remove: "احذف",
  removeTitle: "حذف هذه المحادثة؟",
  removeBody: "لا يمكن استعادتها بعد الحذف.",
  removed: "حُذفت المحادثة",
  attach: "أرفق ملفاً",
  reading: "جارٍ القراءة…",
  ready: "جاهز للإرسال",
  toSend: "ملفات للإرسال",
  chatFiles: "ملفات هذه المحادثة",
  filesNote: "PDF أو Word أو Markdown أو نص، حتى 3 ملفات في المحادثة. يُرسل النص فقط ويبقى الملف على جهازك.",
  fileType: "أرفق ملف PDF أو Word أو Markdown أو نصاً.",
  fileEmpty: (name) => `لا يحوي ${name} نصاً يُقرأ. ملف PDF الممسوح ضوئياً يحوي صور صفحات لا نصاً.`,
  fileTooLong: (name) => `${name} طويل جداً. أرفق حتى 40,000 حرف (نحو 20 صفحة).`,
  tooManyFiles: "تتّسع المحادثة لثلاثة ملفات على الأكثر.",
  fileUnreadable: (name) => `تعذّرت قراءة ${name}. جرّب حفظه من جديد بصيغة PDF أو نص.`,
};

/** `company`: a Company brand has no Discovery, so Nabeeh doesn't claim to read it. */
export const nabeehCopy = (isAr: boolean, company = false): NabeehCopy => {
  const c = isAr ? ar : en;
  if (!company) return c;
  return {
    ...c,
    intro: isAr
      ? `يقرأ نبيه استراتيجية هذه العلامة وهويتها${SHOW_MOODBOARD ? " ولوحات الإلهام" : ""} والأقسام، ويجيب منها ويذكر مصادره.`
      : `Nabeeh reads this brand's strategy, identity${SHOW_MOODBOARD ? ", moodboards" : ""} and departments, answers from them and shows its sources.`,
  };
};
export type { NabeehCopy, Starter };
