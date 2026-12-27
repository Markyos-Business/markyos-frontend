import type { Account, AccountType } from "@/types";
import type { Lang } from "@/types/lang";

type AccountTypeInfo = {
  label: string;
  arLabel: string;
  /** One line under the label on the signup form. */
  description: string;
  arDescription: string;
  icon: string;
  /** The fuller words on the sign-up cards (Stitch a2): the name, what it does, one thing it comes with. */
  signup: Record<Lang, { name: string; line: string; includes: string }>;
  /** The brands home: its title and what a brand is to this account. */
  home: { title: string; noun: string; nounPlural: string };
  /** The same in Arabic. */
  arHome: { title: string; noun: string; nounPlural: string };
  /** The first screen after signup, and every new brand after it. */
  newBrand: { title: string; description: string };
  arNewBrand: { title: string; description: string };
};

/**
 * Studios, freelancers and companies: what each account type is called.
 *
 * Prices and limits are not kept here: they come from the server's
 * /billing/plans/ (features/billing, usePlans and useLimits), which is what
 * the backend enforces and charges (billing epic 2.1).
 */
const ACCOUNT_TYPES: Record<AccountType, AccountTypeInfo> = {
  studio: {
    label: "Studio",
    arLabel: "استوديو",
    description: "Run brands for your clients, with a team.",
    arDescription: "أدِر علامات عملائك مع فريقك.",
    icon: "apartment",
    signup: {
      en: { name: "Studio or agency", line: "Run several brands, a team and client questionnaires in one place.", includes: "Includes the brand board and your team" },
      ar: { name: "استوديو أو وكالة", line: "إدارة عدة علامات تجارية، فرق عمل، واستبيانات العملاء في مكان واحد.", includes: "يشمل لوحة متابعة العلامات والفريق" },
    },
    home: { title: "Your clients' brands", noun: "client brand", nounPlural: "client brands" },
    arHome: { title: "علامات عملائك", noun: "علامة عميل", nounPlural: "علامات عملاء" },
    newBrand: { title: "Create a new brand", description: "Start with a clean workspace, or pull the colours and fonts out of a guideline you already have." },
    arNewBrand: { title: "إنشاء علامة تجارية جديدة", description: "ابدأ بمساحة عمل نظيفة أو استخرج الألوان والخطوط من دليل هوية حالي." },
  },
  freelancer: {
    label: "Freelancer",
    arLabel: "مستقل",
    description: "Work solo on your client brands.",
    arDescription: "اعمل منفردًا على علامات عملائك.",
    icon: "user",
    signup: {
      en: { name: "Freelance designer", line: "Organise discovery, build guidelines and share them with your clients for approval.", includes: "Professional delivery, no complexity" },
      ar: { name: "مصمم مستقل", line: "تنظيم الاكتشاف وبناء دلائل الهوية ومشاركتها مع عملائك للاعتماد.", includes: "تسليم احترافي بدون تعقيد" },
    },
    home: { title: "Your clients' brands", noun: "client brand", nounPlural: "client brands" },
    arHome: { title: "علامات عملائك", noun: "علامة عميل", nounPlural: "علامات عملاء" },
    newBrand: { title: "Create a new brand", description: "Start with a clean workspace, or pull the colours and fonts out of a guideline you already have." },
    arNewBrand: { title: "إنشاء علامة تجارية جديدة", description: "ابدأ بمساحة عمل نظيفة أو استخرج الألوان والخطوط من دليل هوية حالي." },
  },
  company: {
    label: "Company",
    arLabel: "شركة",
    description: "Govern your own brand across departments.",
    arDescription: "أدِر علامتك الخاصة عبر أقسام شركتك.",
    icon: "business-center",
    signup: {
      en: { name: "Company or brand", line: "Unify your brand, align leadership and share the guideline with every department.", includes: "Includes department pages and the copy check" },
      ar: { name: "شركة أو علامة تجارية", line: "توحيد هوية علامتك، مواءمة القيادة، ومشاركة الدليل مع الأقسام.", includes: "يشمل صفحات الأقسام وفحص النص" },
    },
    home: { title: "Your brand", noun: "brand", nounPlural: "brands" },
    arHome: { title: "علامتك", noun: "علامة", nounPlural: "علامات" },
    newBrand: {
      title: "Name your brand",
      description: "Its guideline, departments and governance live in one place. You can rename it later.",
    },
    arNewBrand: {
      title: "سمِّ علامتك",
      description: "دليلها وأقسامها وحوكمتها في مكان واحد، ويمكنك إعادة تسميتها لاحقًا.",
    },
  },
};

const ACCOUNT_TYPE_KEYS = Object.keys(ACCOUNT_TYPES) as AccountType[];

/**
 * The account's type. A browser-only account from before types existed is a
 * studio, as the backend's migration made every existing account.
 */
const accountTypeOf = (account: Account | null): AccountType => account?.accountType ?? "studio";

export { ACCOUNT_TYPES, ACCOUNT_TYPE_KEYS, accountTypeOf };
export type { AccountTypeInfo };
