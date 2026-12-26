import type { AccountType } from "@/types";
import { accountExperience } from "@/lib/data/accountExperience";
import type { Lang } from "@/types/lang";

/** The brands gallery and its header, in English and Arabic. */
const en = {
  search: "Search brands",
  searchPlaceholder: "Search brands…",
  yourBrands: "Your brands",
  summary: (count: number, shared: number, owned: number, limit: number | null) =>
    `${count} brand${count === 1 ? "" : "s"} · ${shared} published${limit !== null ? ` · ${owned} of ${limit} used` : ""}`,
  limitNote: (type: string, limit: number | null, noun: string) => `You own ${limit} ${noun}, the most a ${type} account holds.`,
  reviewPlans: "Compare plans",
  continueSetup: (done: number, total: number) => `Continue setup (${done}/${total})`,
  continueSetupLabel: (brand: string, done: number, total: number, step: string) => `Continue setting up ${brand}: ${done} of ${total} steps done. Next: ${step}.`,
  lastEdited: "Last edited",
  nameAz: "Name A–Z",
  newWorkspace: "New brand",
  welcome: "Start a brand to build its guideline.",
  welcomeNext: "Next for",
  nextStep: "Recommended next step",
  setupProgress: "Brand setup",
  welcomeAllSet: "Every brand you work on is set up. Start a new one when you're ready.",
  welcomeForms: "Questionnaires",
  welcomePeople: "People",
  sharedLegendBefore: "A brand marked",
  shared: "Shared",
  demo: "Demo",
  sharedLegendAfter: "has a published guideline link. Its access settings and password still apply.",
  edited: (when: string) => `Edited ${when}`,
  active: "active",
  empty: "empty",
  sharedWithYou: (role: string) => `Shared with you as ${role}`,
  draft: "Draft",
  roles: { owner: "owner", editor: "editor", studio: "studio", viewer: "viewer", client: "client" } as Record<string, string>,
};

const ar: typeof en = {
  search: "ابحث في العلامات",
  searchPlaceholder: "ابحث في العلامات…",
  yourBrands: "علاماتك",
  summary: (count, shared, owned, limit) =>
    `${count} ${count === 1 ? "علامة" : "علامات"} · ${shared} منشورة${limit !== null ? ` · ${owned} من ${limit} مستخدمة` : ""}`,
  limitNote: (type, limit, noun) => `تملك ${limit} ${noun}، وهو الحد الأقصى لحساب ${type}.`,
  reviewPlans: "قارن الخطط",
  continueSetup: (done, total) => `متابعة الإعداد (${done}/${total})`,
  continueSetupLabel: (brand, done, total, step) => `متابعة إعداد \u2068${brand}\u2069: اكتملت ${done} من ${total} خطوات. التالي: ${step}.`,
  lastEdited: "آخر تعديل",
  nameAz: "الاسم أ–ي",
  newWorkspace: "علامة جديدة",
  welcome: "ابدأ علامة لتبني دليلها.",
  welcomeNext: "التالي في",
  nextStep: "الخطوة التالية الموصى بها",
  setupProgress: "تقدّم الإعداد",
  welcomeAllSet: "كل علامة تعمل عليها مكتملة الإعداد. ابدأ علامة جديدة متى شئت.",
  welcomeForms: "الاستبيانات",
  welcomePeople: "الأشخاص",
  sharedLegendBefore: "العلامة الموسومة بـ",
  shared: "مشاركة",
  demo: "تجريبية",
  sharedLegendAfter: "لها رابط دليل منشور، وتبقى إعدادات الوصول وكلمة المرور سارية.",
  edited: (when) => `عُدّلت ${when}`,
  active: "نشطة",
  empty: "فارغة",
  sharedWithYou: (role) => `مشاركة معك بصفة ${role}`,
  draft: "مسودة",
  roles: { owner: "مالك", editor: "محرّر", studio: "استوديو", viewer: "مشاهد", client: "عميل" },
};

export const BRANDS_COPY: Record<Lang, typeof en> = { en, ar };

/** The company owns its brand; it is not presented as a studio's client. */
export function brandsCopyFor(type: AccountType, lang: Lang): typeof en {
  const copy = BRANDS_COPY[lang];
  const experience = accountExperience(type, lang);
  return { ...copy, summary: (count, shared, owned, limit) => lang === "ar"
    ? `${count} ${count === 1 ? "علامة" : "علامات"} · ${shared} ${experience.sharedAudience}${limit !== null ? ` · ${owned} من ${limit} مستخدمة` : ""}`
    : `${count} brand${count === 1 ? "" : "s"} · ${shared} ${experience.sharedAudience}${limit !== null ? ` · ${owned} of ${limit} used` : ""}`,
  };
}
