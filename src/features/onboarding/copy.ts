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

export const GOALS: Record<OnboardingSide, Opt[]> = {
  studio: [
    { value: "discovery", ...t("Better client discovery", "اكتشاف أعمق مع العميل") },
    { value: "sites", ...t("Guideline sites that build themselves", "مواقع دليل تبني نفسها") },
    { value: "projects", ...t("All my projects in one place", "كل مشاريعي في مكان واحد") },
    { value: "handoff", ...t("A handoff worthy of the work", "تسليم يليق بعملي") },
  ],
  company: [
    { value: "voice", ...t("Content that sounds like us", "محتوى يتحدث بصوت علامتنا") },
    { value: "hub", ...t("Our whole brand in one place", "علامتنا كلها في مكان واحد") },
    { value: "files", ...t("The right file in every hand", "الملف الصحيح في يد كل موظف") },
    { value: "agencies", ...t("Easier work with our studio and agencies", "عمل أسهل مع الاستوديو والوكالات") },
  ],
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
  aboutTitle: { studio: t("Tell us about your studio.", "عرّفنا باستوديوك."), company: t("Tell us about your company.", "عرّفنا بشركتك.") },
  aboutSub: t("One minute, and we'll shape your start around it.", "دقيقة واحدة، ونرتّب لك البداية على مقاسك."),
  nameLabel: { studio: t("Studio name", "اسم الاستوديو"), company: t("Company name", "اسم الشركة") },
  namePlaceholder: { studio: t("e.g. Noon Studio", "مثال: استوديو نون"), company: t("e.g. Sanabel Bakery", "مثال: مخبز السنابل") },
  nameError: t("Add a name.", "أضف اسمًا."),
  goalLabel: t("What should Markyos help with first?", "بماذا تريد أن نبدأ؟"),
  goalError: t("Pick one.", "اختر واحدًا."),
  teamLabel: {
    studio: t("How many people on your team? (optional)", "كم شخصاً في فريقك؟ (اختياري)"),
    company: t("How many people work at the company? (optional)", "كم موظفاً في الشركة؟ (اختياري)"),
  },
  industryLabel: {
    studio: t("What field are your clients in? (optional)", "في أي مجال عملاؤك؟ (اختياري)"),
    company: t("What field is your company in? (optional)", "في أي مجال شركتك؟ (اختياري)"),
  },
  heardLabel: t("How did you hear about Markyos? (optional)", "كيف عرفت ماركيوس؟ (اختياري)"),
  heardPlaceholder: t("Choose…", "اختر..."),
  continue: t("Continue", "متابعة"),
  wrongType: t("Wrong account type? Change it in your account settings.", "اخترت نوع حساب خطأ؟ غيّره من إعدادات حسابك."),
  firstTitle: { studio: t("Let's send your first discovery form.", "لنرسل أول استبيان اكتشاف."), company: t("Let's teach Markyos your voice.", "لنعرّف ماركيوس بصوت علامتك.") },
  firstSub: {
    studio: t("Your client answers in Arabic or English, with no account. The answers land here.", "يجيب عميلك بالعربية أو الإنجليزية، دون حساب. وتصلك إجاباته هنا."),
    company: t("Then paste any text, and see if it sounds like you.", "ثم الصق أي نص، واعرف إن كان يشبهك."),
  },
  clientLabel: t("Client or project name", "اسم العميل أو المشروع"),
  clientPlaceholder: t("e.g. Ward Café", "مثال: مقهى ورد"),
  clientError: t("Add the client or project name.", "أضف اسم العميل أو المشروع."),
  typeLabel: t("Project type", "نوع المشروع"),
  prepare: t("Prepare the form", "جهّز الاستبيان"),
  preparing: t("Preparing…", "جارٍ التجهيز…"),
  prepareFailed: t("That didn't save. Try again.", "لم يُحفظ ذلك. حاول مرة أخرى."),
  skip: { studio: t("Skip to the studio board", "تخطَّ إلى لوحة الاستوديو"), company: t("Skip to the brand home", "تخطَّ إلى مركز العلامة") },
  back: t("Back", "رجوع"),
  voiceA: t("We have voice guidelines", "لدينا إرشادات للصوت"),
  voiceALine: t("Copy them from your guide, and paste them here.", "انسخها من دليلكم، والصقها هنا."),
  voiceB: t("We have nothing written", "ليس لدينا شيء مكتوب"),
  voiceBLine: t("Answer five questions, and the Brand Brain writes the draft.", "أجب عن خمسة أسئلة، ويكتب عقل العلامة المسودة."),
  editable: t("Every step can be changed or skipped later.", "جميع الخطوات قابلة للتعديل والتخطي لاحقاً."),
  langSwitch: t("Language", "اللغة"),
  checklistTitle: t("Your first steps", "خطواتك الأولى"),
  checklistCount: (done: number, of: number) => t(`${done} of ${of}`, `${done} من ${of}`),
  checklistHide: t("Hide", "إخفاء"),
  checklistOpen: t("Show your first steps", "اعرض خطواتك الأولى"),
  checklistClose: t("Collapse", "طيّ"),
  checklistDone: t("All set. Markyos is yours now.", "انتهيت. ماركيوس جاهز لك الآن."),
};

export const CHECKLIST: Record<ChecklistItemId, T> = {
  send_form: t("Send your first discovery form", "أرسل أول استبيان اكتشاف"),
  studio_theme: t("Put your studio's logo and colours on your forms", "ضع شعار استوديوك وألوانه على استبياناتك"),
  read_answers: t("Read your client's answers", "اقرأ إجابات عميلك"),
  brand_kit: t("Upload a brand kit, and watch the guideline site build", "ارفع ملفات علامة، وشاهد موقع الدليل يُبنى"),
  invite: t("Invite a teammate", "ادعُ زميلاً"),
  voice: t("Set up your brand voice", "اضبط صوت علامتك"),
  tone_check: t("Run your first tone check", "أجرِ أول مراجعة نبرة"),
  files: t("Upload your brand files", "ارفع ملفات علامتك"),
  publish: t("Publish your brand hub", "انشر مركز علامتك"),
  invite_studio: t("Invite your studio", "ادعُ الاستوديو"),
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
