import type { AccountTab } from "./types";

export const ACCOUNT_TABS: { key: AccountTab; label: string; arLabel: string; icon: string; intro: string; arIntro: string }[] = [
  { key: "profile", label: "Profile and security", arLabel: "الملف الشخصي والأمان", icon: "user", intro: "Your details, email, two-step sign-in and the browsers you're signed in on.", arIntro: "إدارة بياناتك الشخصية، البريد الإلكتروني، التحقق بخطوتين، والجلسات النشطة لحسابك." },
  { key: "billing", label: "Subscription and billing", arLabel: "الاشتراك والفوترة", icon: "credit-card", intro: "Your account's plan and what each brand is on.", arIntro: "خطة حسابك وما تشترك فيه كل علامة تجارية." },
  { key: "organisation", label: "Organisation and usage", arLabel: "المؤسسة والاستهلاك", icon: "apartment", intro: "Your account type and what your brands hold.", arIntro: "نوع حسابك ومؤشرات استخدام علاماتك." },
];

export const isAccountTab = (v: string | null): v is AccountTab => v === "profile" || v === "billing" || v === "organisation";

/**
 * SSO and the account audit log belong to the Enterprise plan, which isn't
 * sold at launch: hidden for every account until it is (12 Dec 2026). Set
 * NEXT_PUBLIC_ENTERPRISE="1" to show them again.
 */
export const SHOW_ENTERPRISE = process.env.NEXT_PUBLIC_ENTERPRISE === "1";
