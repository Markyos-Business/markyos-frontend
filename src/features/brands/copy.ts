import type { AccountType } from "@/types";
import { accountExperience } from "@/lib/data/accountExperience";
import type { Lang } from "@/types/lang";

/** The brands gallery and its header, in English and Arabic. */
const en = {
  search: "Search brands",
  searchPlaceholder: "Search brands…",
  title: "Brands",
  subtitle: "Manage your brands, or pick up work on the ones shared with you.",
  owned: (n: number) => `Your brands (${n})`,
  sharedWithMe: (n: number) => `Shared with you (${n})`,
  yourBrands: "Your brands",
  summary: (count: number, shared: number, owned: number, limit: number | null) =>
    `${count} brand${count === 1 ? "" : "s"} · ${shared} published${limit !== null ? ` · ${owned} of ${limit} used` : ""}`,
  limitNote: (type: string, limit: number | null, noun: string) => `You own ${limit} ${noun}, the most a ${type} account holds.`,
  reviewPlans: "Compare plans",
  continueSetup: (done: number, total: number) => `Continue setup (${done} of ${total})`,
  continueSetupLabel: (brand: string, done: number, total: number, step: string) => `Continue setting up ${brand}: ${done} of ${total} steps done. Next: ${step}.`,
  lastEdited: "Last edited",
  nameAz: "Name A–Z",
  newWorkspace: "New brand",
  newWorkspaceLine: "Start from scratch or import an existing guideline",
  firstTitle: "Start with your first brand",
  firstLine: "Each brand brings its discovery questionnaire, strategy, assets and interactive guideline together under one link.",
  noMatchTitle: "No brand matches your search",
  noMatchLine: "Try another name, or clear the search to see every brand.",
  clearSearch: "Clear search",
  welcome: "Start a brand to build its guideline.",
  welcomeNext: "Next for",
  nextStep: "Recommended next step",
  nextLine: (done: number, total: number) => (done ? `${done} of ${total} setup steps are done. This one comes next.` : "The first step of the brand's setup."),
  setupProgress: "Brand setup",
  welcomeAllSet: "Every brand you work on is set up. Start a new one when you're ready.",
  welcomeForms: "Questionnaires",
  welcomePeople: "People",
  published: "Published",
  shared: "Shared",
  demo: "Demo",
  edited: (when: string) => `Edited ${when}`,
  active: "active",
  empty: "empty",
  draft: "In progress",
  roles: { owner: "owner", editor: "editor", studio: "studio", viewer: "viewer", client: "client" } as Record<string, string>,
};

const ar: typeof en = {
  search: "ابحث في البراندات",
  searchPlaceholder: "ابحث عن براند…",
  title: "البراندات",
  subtitle: "أدِر برانداتك أو تابع العمل على البراندات المُشاركة معك.",
  owned: (n) => `برانداتك (${n})`,
  sharedWithMe: (n) => `مُشاركة معك (${n})`,
  yourBrands: "برانداتك",
  summary: (count, shared, owned, limit) =>
    `${count} ${count === 1 ? "براند" : "براندات"} · ${shared} منشورة${limit !== null ? ` · ${owned} من ${limit} مستخدمة` : ""}`,
  limitNote: (type, limit, noun) => `تملك ${limit} ${noun}، وهو الحد الأقصى لحساب ${type}.`,
  reviewPlans: "قارن الخطط",
  continueSetup: (done, total) => `متابعة الإعداد (${done} من ${total})`,
  continueSetupLabel: (brand, done, total, step) => `متابعة إعداد \u2068${brand}\u2069: اكتملت ${done} من ${total} خطوات. التالي: ${step}.`,
  lastEdited: "آخر تعديل",
  nameAz: "الاسم أ–ي",
  newWorkspace: "إنشاء براند جديد",
  newWorkspaceLine: "ابدأ من الصفر أو استورد دليل هوية حالي",
  firstTitle: "ابدأ بأول براند في مساحتك",
  firstLine: "يجمع كل براند استبيان الاكتشاف، الاستراتيجية، الأصول، ودليل الهوية التفاعلي في رابط واحد منظّم.",
  noMatchTitle: "لا يوجد براند مطابق لبحثك",
  noMatchLine: "جرّب كتابة اسم آخر أو امسح حقل البحث لعرض جميع البراندات.",
  clearSearch: "مسح البحث",
  welcome: "ابدأ براندًا لتبني دليله.",
  welcomeNext: "التالي في",
  nextStep: "الخطوة التالية الموصى بها",
  nextLine: (done, total) => (done ? `اكتملت ${done} من ${total} خطوات إعداد. هذه هي الخطوة التالية.` : "أولى خطوات إعداد البراند."),
  setupProgress: "تقدّم الإعداد",
  welcomeAllSet: "كل براند تعمل عليه مكتمل الإعداد. ابدأ براندًا جديدًا متى شئت.",
  welcomeForms: "الاستبيانات",
  welcomePeople: "الأشخاص",
  published: "منشور",
  shared: "مُشارك",
  demo: "تجريبية",
  edited: (when) => `آخر تعديل ${when}`,
  active: "نشطة",
  empty: "فارغة",
  draft: "قيد البناء",
  roles: { owner: "مالك", editor: "محرّر", studio: "استوديو", viewer: "مشاهد", client: "عميل" },
};

export const BRANDS_COPY: Record<Lang, typeof en> = { en, ar };

/** The company owns its brand; it is not presented as a studio's client. */
export function brandsCopyFor(type: AccountType, lang: Lang): typeof en {
  const copy = BRANDS_COPY[lang];
  const experience = accountExperience(type, lang);
  return { ...copy, summary: (count, shared, owned, limit) => lang === "ar"
    ? `${count} ${count === 1 ? "براند" : "براندات"} · ${shared} ${experience.sharedAudience}${limit !== null ? ` · ${owned} من ${limit} مستخدمة` : ""}`
    : `${count} brand${count === 1 ? "" : "s"} · ${shared} ${experience.sharedAudience}${limit !== null ? ` · ${owned} of ${limit} used` : ""}`,
  };
}
