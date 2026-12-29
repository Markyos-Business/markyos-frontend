/**
 * Onboarding copy, from the designer's spec section 11 (Arabic written first,
 * English beside it). Option values match the backend's lists in
 * apps/accounts/onboarding.py.
 */
import type { Lang } from "@/types";
import type { ChecklistItemId, OnboardingSide } from "./types";

type T = { en: string; ar: string };
type Opt = { value: string } & T;

const t = (en: string, ar: string): T => ({ en, ar });

type Goal = Opt & { hint: T; icon: string };

/** What someone can start with (Stitch a5, A02): the goal opens its task and orders the first steps. */
export const GOALS: Record<OnboardingSide, Goal[]> = {
  studio: [
    { value: "discovery", ...t("Start a new brand", "بناء علامة جديدة"), hint: t("A questionnaire to share with your client", "استبيان اكتشاف ومشاركة مع العميل"), icon: "clipboard-list" },
    { value: "sites", ...t("Create guidelines", "إنشاء دليل هوية"), hint: t("Add the logo and colours for a first draft", "ارفع الشعار والألوان لمسودة فورية"), icon: "palette" },
    { value: "projects", ...t("Manage a brand", "إدارة علامة قائمة"), hint: t("Keep its files in one library", "تنظيم الملفات والأصول في المكتبة"), icon: "folder" },
    { value: "handoff", ...t("Deliver a brand", "تسليم علامة لعميل"), hint: t("See what's ready and copy a summary", "مراجعة الجاهزية وملخص التسليم"), icon: "handshake" },
  ],
  company: [
    { value: "strategy", ...t("Build our strategy", "بناء استراتيجيتنا"), hint: t("Nabeeh reads what you have, or asks you", "يقرأ نبيه ما لديك، أو يسألك"), icon: "forum" },
    { value: "hub", ...t("Set up our brand", "إعداد علامتنا الحالية"), hint: t("One logo, colour or font is enough", "شعار أو لون أو خط واحد يكفي للبداية"), icon: "palette" },
    { value: "voice", ...t("Define our voice", "تأسيس نبرة علامتنا"), hint: t("Quick questions, then a draft you edit", "أسئلة سريعة تنتج مسودة قابلة للتعديل"), icon: "voice" },
    { value: "check", ...t("Check our writing", "مراجعة نص"), hint: t("Compare a text with your brand voice", "افحص نصاً أو منشوراً وفق نبرة علامتك"), icon: "spellcheck" },
    { value: "files", ...t("Organise our files", "تنظيم ملفاتنا"), hint: t("One library, with access for the team", "مكتبة مركزية بصلاحيات للفريق"), icon: "folder" },
  ],
};

type FirstTask = { eyebrow: T; title: T; sub: T; cta: T; label?: T };

/** The start of each goal's task (Stitch a5, A03). */
export const FIRST_TASK: Record<string, FirstTask> = {
  discovery: {
    eyebrow: t("Start with a new brand", "لنبدأ ببناء علامة جديدة"),
    title: t("What kind of project is it?", "ما نوع المشروع؟"),
    sub: t("Name the client and the project type, and we'll prepare the questionnaire.", "حدّد اسم العميل ونوع المشروع لتجهيز استبيان البداية."),
    cta: t("Prepare the questionnaire", "تجهيز الاستبيان"),
    label: t("Project or client name", "اسم المشروع أو العميل"),
  },
  sites: {
    eyebrow: t("Start with guidelines", "لنبدأ بإنشاء دليل هوية"),
    title: t("What's the guide for?", "ما اسم مشروع الدليل؟"),
    sub: t("Only you can see the preview until you decide to share it.", "المعاينة ستكون خاصة بك تماماً حتى تقرر مشاركتها."),
    cta: t("Add the identity", "إضافة الهوية"),
    label: t("Guide project name", "اسم مشروع الدليل"),
  },
  projects: {
    eyebrow: t("Start managing a brand", "لنبدأ بإدارة علامة قائمة"),
    title: t("Which brand will you manage?", "أي علامة ستدير؟"),
    sub: t("Pick a project you have, or make a new file space for the client.", "اختر مشروعاً قائماً أو أنشئ مساحة ملفات جديدة للعميل."),
    cta: t("Open the files", "فتح الملفات"),
    label: t("Brand or client name", "اسم العلامة أو العميل"),
  },
  handoff: {
    eyebrow: t("Start a handover", "لنبدأ بتسليم علامة لعميل"),
    title: t("Which project is ready?", "ما المشروع الجاهز للتسليم؟"),
    sub: t("Pick a project to review its handover, or name one and add its identity first.", "حدد مشروعاً لمراجعة ملخص التسليم أو أضف اسماً لرفع الهوية أولاً."),
    cta: t("Review the handover", "مراجعة التسليم"),
    label: t("Project name", "اسم المشروع"),
  },
  strategy: {
    eyebrow: t("Start with Nabeeh", "لنبدأ مع نبيه"),
    title: t("Do you have a strategy already?", "هل لديك استراتيجية جاهزة؟"),
    sub: t("Nabeeh reads the one you have and asks only about the gaps, or builds a first one with you.", "يقرأ نبيه استراتيجيتك ويسأل عمّا ينقصها فقط، أو يبني معك استراتيجية أولى."),
    cta: t("Continue", "متابعة"),
  },
  hub: {
    eyebrow: t("Start setting up our brand", "لنبدأ بإعداد علامتنا الحالية"),
    title: t("What's your brand called?", "ما اسم علامتك؟"),
    sub: t("One logo, colour or font is enough for a first draft of the guide.", "شعار أو لون أو خط واحد يكفي لإنشاء مسودة الدليل."),
    cta: t("Add the identity", "إضافة الهوية"),
    label: t("Brand name", "اسم العلامة"),
  },
  voice: {
    eyebrow: t("Start defining our voice", "لنبدأ بتأسيس نبرة علامتنا"),
    title: t("What's your brand called?", "ما اسم علامتك؟"),
    sub: t("Then a few quick questions make a draft you can edit and approve.", "ثم أسئلة سريعة تنتج مسودة نبرة قابلة للتعديل والاعتماد."),
    cta: t("Start the questions", "بدء الأسئلة"),
    label: t("Brand name", "اسم العلامة"),
  },
  check: {
    eyebrow: t("Start checking our writing", "لنبدأ بمراجعة نص"),
    title: t("Do you have voice guidelines?", "هل لديك إرشادات للنبرة؟"),
    sub: t("Paste the ones you have, or answer quick questions and we'll build them together.", "ألصق إرشاداتك الحالية أو أجب عن أسئلة سريعة لنبنيها معاً."),
    cta: t("Continue", "متابعة"),
  },
  files: {
    eyebrow: t("Start organising our files", "لنبدأ بتنظيم ملفاتنا"),
    title: t("Which brand are these files for?", "لأي علامة هذه الملفات؟"),
    sub: t("Who can open the library follows your team's access.", "الوصول إلى المكتبة والملفات يُضبط حسب صلاحيات الفريق."),
    cta: t("Open the library", "فتح المكتبة"),
    label: t("Brand name", "اسم العلامة"),
  },
};

export const TEAM_SIZES: Record<OnboardingSide, Opt[]> = {
  studio: [
    { value: "solo", ...t("Just me", "أنا فقط") },
    { value: "2-5", ...t("2 to 5", "2 إلى 5") },
    { value: "6-15", ...t("6 to 15", "6 إلى 15") },
    { value: "15+", ...t("More than 15", "أكثر من 15") },
  ],
  company: [
    { value: "1-10", ...t("1 to 10", "1 إلى 10") },
    { value: "11-50", ...t("11 to 50", "11 إلى 50") },
    { value: "51-200", ...t("51 to 200", "51 إلى 200") },
    { value: "200+", ...t("More than 200", "أكثر من 200") },
  ],
};

const INDUSTRY_LIST: Opt[] = [
  { value: "tech", ...t("Tech and startups", "التقنية والشركات الناشئة") },
  { value: "food", ...t("Food and hospitality", "المطاعم والضيافة") },
  { value: "retail", ...t("Retail and ecommerce", "التجزئة والتجارة الإلكترونية") },
  { value: "real_estate", ...t("Real estate", "العقار") },
  { value: "health", ...t("Health", "الصحة") },
  { value: "education", ...t("Education", "التعليم") },
  { value: "government", ...t("Government and nonprofit", "الحكومة والقطاع غير الربحي") },
];
const ALL_KINDS: Opt = { value: "all_kinds", ...t("All kinds", "مجالات متنوعة") };
const OTHER: Opt = { value: "other", ...t("Other", "أخرى") };

export const INDUSTRIES: Record<OnboardingSide, Opt[]> = {
  studio: [...INDUSTRY_LIST, ALL_KINDS, OTHER],
  company: [...INDUSTRY_LIST, OTHER],
};

export const HEARD_FROM: Opt[] = [
  { value: "instagram", ...t("Instagram", "إنستغرام") },
  { value: "linkedin", ...t("LinkedIn", "لينكدإن") },
  { value: "search", ...t("Search", "بحث") },
  { value: "friend", ...t("A colleague or friend", "زميل أو صديق") },
  { value: "studio", ...t("A studio sent me", "استوديو أرسلني") },
  OTHER,
];

/** Project types: the three questionnaire templates that already exist. */
export const PROJECT_TYPES: Opt[] = [
  { value: "new_brand", ...t("New brand", "علامة جديدة") },
  { value: "rebrand", ...t("Rebrand", "إعادة بناء علامة") },
  { value: "sub_brand", ...t("Sub brand", "علامة فرعية") },
];

const COPY = {
  step: (n: number, of: number) => t(`Step ${n} of ${of}`, `الخطوة ${n} من ${of}`),
  draftSaved: t("Draft saved", "تم حفظ المسودة"),
  saving: t("Saving…", "جارٍ الحفظ…"),
  saved: t("Saved", "تم الحفظ"),
  saveFailed: t("Couldn't save", "تعذّر الحفظ"),
  retry: t("Try again", "إعادة المحاولة"),
  openWorkspace: t("Open my workspace", "فتح مساحتي"),
  aboutTitle: t("What would you like to do first?", "ما أول شيء تريد إنجازه؟"),
  aboutSub: t("We ask once, then open the right task straight away.", "نسألك عن هدفك مرة واحدة لنفتح لك المهمة المناسبة مباشرة."),
  nameLabel: t("Workspace name", "اسم مساحة العمل"),
  namePlaceholder: { studio: t("e.g. Noon Studio", "مثال: استوديو نون"), company: t("e.g. Sanabel Bakery", "مثال: مخبز السنابل") },
  nameError: t("Enter a workspace name to continue.", "أدخل اسم مساحة العمل للمتابعة."),
  goalLabel: t("Choose a starting point", "اختر ما تريد البدء به"),
  goalError: t("Choose a starting point.", "اختر ما تريد البدء به."),
  optional: t("Optional details (team size and field)", "تفاصيل اختيارية (حجم الفريق والمجال)"),
  teamLabel: {
    studio: t("How many people on your team?", "كم شخصاً في فريقك؟"),
    company: t("How many people work at the company?", "كم موظفاً في الشركة؟"),
  },
  industryLabel: {
    studio: t("What field are your clients in?", "في أي مجال عملاؤك؟"),
    company: t("What field is your company in?", "في أي مجال شركتك؟"),
  },
  heardLabel: t("How did you hear about Markyos?", "كيف عرفت ماركيوس؟"),
  heardPlaceholder: t("Choose…", "اختر..."),
  continue: t("Continue", "متابعة"),
  wrongType: t("Wrong account type? See your account settings.", "اخترت نوع حساب خطأ؟ راجع إعدادات حسابك."),
  brandLabel: t("Project", "المشروع"),
  companyBrandLabel: t("Brand", "العلامة"),
  newBrand: t("Add a new one…", "إضافة جديد..."),
  brandError: t("Add a name.", "أضف اسماً."),
  clientPlaceholder: t("e.g. Ward Café", "مثال: مقهى ورد"),
  typeLabel: t("Project type", "نوع المشروع"),
  privateNote: t("Saved as a private draft. Nothing is published by itself.", "تُحفظ كمسودة خاصة ولا يُنشر أي رابط تلقائياً."),
  prepareFailed: t("That didn't save. Try again.", "لم يُحفظ ذلك. حاول مرة أخرى."),
  skip: t("Skip to the workspace", "تخطي إلى مساحة العمل"),
  later: t("Later", "لاحقاً"),
  back: t("Back", "رجوع"),
  // The demo brand «سنبلة» / Sunbula (Stitch a5 A03, D01).
  tryDemo: t("Try the example", "تجربة مثال"),
  demoOpening: t("Opening the example", "جارٍ فتح المثال"),
  demoFailed: t("The example couldn't open. Try again in a moment.", "تعذّر فتح المثال. حاول مجدداً بعد قليل."),
  demoBrands: t("Back to brands", "العودة إلى العلامات"),
  demoTitle: {
    studio: t("This is a demo. Your projects won't change.", "هذه تجربة. لن تتغير مشاريعك."),
    company: t("This is a demo. Your brand won't change.", "هذه تجربة. لن تتغير علامتك."),
  },
  demoOff: t("Publishing, sharing, handover and invitations are off here.", "النشر والمشاركة والتسليم والدعوات معطّلة في الوضع التجريبي."),
  demoReturn: {
    studio: t("Back to my project", "العودة إلى مشروعي"),
    company: t("Back to my brand", "العودة إلى علامتي"),
  },
  demoStart: {
    studio: t("Start my own project", "بدء مشروعي"),
    company: t("Start my own brand", "بدء علامتي"),
  },
  voiceA: t("Yes, I'll paste them", "نعم، سألصقها"),
  voiceALine: t("Copy them from your guide.", "انسخها من دليلكم."),
  voiceB: t("Help me define them", "أحتاج مساعدة لتأسيسها"),
  voiceBLine: t("Five quick questions, then Nabeeh drafts them.", "خمسة أسئلة سريعة، ثم يكتب نبيه المسودة."),
  langSwitch: t("Language", "اللغة"),
  checklistTitle: t("Your first steps", "خطواتك الأولى"),
  checklistCount: (done: number, of: number) => t(`${done} of ${of} done`, `أنجزت ${done} من ${of}`),
  checklistHide: t("Hide", "إخفاء"),
  checklistOpen: t("Show your first steps", "اعرض خطواتك الأولى"),
  checklistClose: t("Collapse", "طيّ"),
  checklistDone: t("All set. Markyos is yours now.", "انتهيت. ماركيوس جاهز لك الآن."),
  checklistPath: t("Your goal:", "المسار:"),
  checklistNext: t("Keep going", "متابعة العمل"),
  checklistChange: t("Change goal", "تغيير الهدف"),
  checklistTour: t("New here? Take the 5-minute tour", "جديد هنا؟ خذ جولة في 5 دقائق"),
  checklistRestore: t("Show first steps again", "استعادة خطوات البداية"),
};

export const CHECKLIST: Record<ChecklistItemId, T> = {
  send_form: t("Share the questionnaire", "مشاركة الاستبيان"),
  studio_theme: t("Put your logo and colours on it", "تخصيص النموذج"),
  read_answers: t("Read your client's answers", "قراءة الإجابات"),
  identity: t("Add the identity", "إضافة الهوية"),
  review_draft: t("Review the draft", "مراجعة المسودة"),
  open_guide: t("Open the guide", "فتح الدليل"),
  strategy: t("Start the strategy", "بدء الاستراتيجية"),
  voice: t("Set the brand voice", "ضبط النبرة"),
  tone_check: t("Check a real text", "فحص نص حقيقي"),
  files: t("Add a file", "إضافة ملف"),
  open_file: t("Open a saved file", "فتح ملف محفوظ"),
  one_item: t("Finish one item", "اكتمال مادة واحدة"),
  handover_copy: t("Review and copy the summary", "مراجعة ونسخ الملخص"),
  handed_off: t("Hand the project over", "تسليم المشروع"),
  invite: t("Invite the team", "دعوة الفريق"),
  invite_studio: t("Invite your studio", "دعوة الاستوديو"),
  demo: t("Explore the demo project", "استكشاف المشروع التجريبي"),
};

export type OnboardingCopy = typeof COPY;
export const ONBOARDING_COPY = COPY;

/** One string in the interface language. */
export function pick(text: T, lang: Lang): string {
  return lang === "ar" ? text.ar : text.en;
}

export function options(list: Opt[], lang: Lang) {
  return list.map((o) => ({ value: o.value, label: pick(o, lang) }));
}
