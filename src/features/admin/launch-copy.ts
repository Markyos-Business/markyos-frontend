import type { AdminLaunchOfferStatus } from "./types";

// The launch offer in the admin billing tool, in English and Arabic (spec §7:
// sentence case, verb-first buttons, no emoji). The server decides when the
// offer runs and refuses impossible windows; these words describe its answers.

type Copy = {
  tab: string;
  intro: (percent: number, months: number) => string;
  statuses: Record<AdminLaunchOfferStatus, string>;
  fields: { status: string; firstDay: string; lastDay: string; terms: string; source: string };
  terms: (percent: number, months: number) => string;
  startsNow: string;
  noEnd: string;
  source: { admin: (who: string, when: string) => string; settings: string; none: string };
  utcNote: string;
  missing: { title: string; body: (types: string) => string };
  setDates: string;
  changeDates: string;
  end: string;
  loadFailed: { en: string; ar: string };
  dialog: {
    title: string;
    firstDay: string;
    firstDayHint: string;
    lastDay: string;
    lastDayHint: string;
    note: string;
    noteHint: string;
    submit: string;
    done: string;
    errors: { lastDayRequired: string; firstAfterLast: string; noteRequired: string };
  };
  endConfirm: { title: string; body: string; reason: string; confirm: string; done: string };
  /** The server's refusal codes, in words. */
  refused: Record<"ends_in_past" | "starts_after_end" | "too_far" | "missing_plans" | "not_running", string>;
  failed: { save: { en: string; ar: string }; end: { en: string; ar: string } };
};

const LOAD_FAILED = { en: "Couldn't load the launch offer.", ar: "تعذّر تحميل عرض الإطلاق." };
const SAVE_FAILED = { en: "Couldn't save the dates. Try again.", ar: "تعذّر حفظ التواريخ. حاول مرة أخرى." };
const END_FAILED = { en: "Couldn't end the offer. Try again.", ar: "تعذّر إنهاء العرض. حاول مرة أخرى." };

const en: Copy = {
  tab: "Launch offer",
  intro: (p, m) => `${p}% off the first ${m} months of a monthly plan, on an account's first purchase. Set the days it runs; the website and checkout follow within a few minutes.`,
  statuses: { live: "Live", scheduled: "Scheduled", ended: "Ended", off: "Off" },
  fields: { status: "Status", firstDay: "First day", lastDay: "Last day", terms: "Terms", source: "Last set by" },
  terms: (p, m) => `${p}% off for ${m} months · monthly plans · first purchase only`,
  startsNow: "Running from when it was saved",
  noEnd: "None",
  source: {
    admin: (who, when) => `${who}, ${when}`,
    settings: "Server settings, until an admin saves dates here",
    none: "Not set yet",
  },
  utcNote: "Days are in UTC: the offer starts at 00:00 UTC on the first day and ends after the last day. The 30% and 3 months are fixed by the PayPal launch plans.",
  missing: { title: "Launch plans missing", body: (t) => `No PayPal launch plan for ${t}. Dates can't be saved until one is set for every type.` },
  setDates: "Set dates",
  changeDates: "Change dates",
  end: "End offer now",
  loadFailed: LOAD_FAILED,
  dialog: {
    title: "Launch offer dates",
    firstDay: "First day",
    firstDayHint: "Leave empty to start it now.",
    lastDay: "Last day",
    lastDayHint: "It runs to the end of this day, UTC.",
    note: "Why",
    noteHint: "Kept in the audit log.",
    submit: "Save dates",
    done: "Launch offer dates saved.",
    errors: { lastDayRequired: "Pick the last day.", firstAfterLast: "The first day must be on or before the last day.", noteRequired: "Say why." },
  },
  endConfirm: {
    title: "End the launch offer now?",
    body: "New buyers pay the full price from now on, and checkouts opened on the offer but not yet approved won't go through. People who already bought on it keep their discounted months.",
    reason: "Why",
    confirm: "End offer",
    done: "The launch offer has ended.",
  },
  refused: {
    ends_in_past: "The last day has already passed.",
    starts_after_end: "The first day is after the last day.",
    too_far: "The last day can be at most two years away.",
    missing_plans: "A PayPal launch plan is missing, so the offer can't run.",
    not_running: "There's no offer running.",
  },
  failed: { save: SAVE_FAILED, end: END_FAILED },
};

const ar: Copy = {
  tab: "عرض الإطلاق",
  intro: (p, m) => `خصم ${p}% على أول ${m} أشهر من الخطة الشهرية، عند أول شراء للحساب. اضبط أيام العرض، ويتبعها الموقع وصفحة الدفع خلال دقائق.`,
  statuses: { live: "سارٍ", scheduled: "مجدول", ended: "انتهى", off: "متوقف" },
  fields: { status: "الحالة", firstDay: "اليوم الأول", lastDay: "اليوم الأخير", terms: "الشروط", source: "آخر من ضبطه" },
  terms: (p, m) => `خصم ${p}% لمدة ${m} أشهر · الخطط الشهرية · لأول شراء فقط`,
  startsNow: "سارٍ منذ حفظه",
  noEnd: "لا يوجد",
  source: {
    admin: (who, when) => `${who}، ${when}`,
    settings: "إعدادات الخادم، إلى أن يحفظ مسؤول التواريخ هنا",
    none: "لم يُضبط بعد",
  },
  utcNote: "الأيام بتوقيت UTC: يبدأ العرض الساعة 00:00 UTC في اليوم الأول وينتهي بنهاية اليوم الأخير. نسبة 30% ومدة 3 أشهر ثابتتان في خطط الإطلاق على PayPal.",
  missing: { title: "خطط الإطلاق ناقصة", body: (t) => `لا توجد خطة إطلاق في PayPal لـ ${t}. لا يمكن حفظ التواريخ حتى تُعدّ خطة لكل نوع.` },
  setDates: "اضبط التواريخ",
  changeDates: "غيّر التواريخ",
  end: "أنهِ العرض الآن",
  loadFailed: LOAD_FAILED,
  dialog: {
    title: "تواريخ عرض الإطلاق",
    firstDay: "اليوم الأول",
    firstDayHint: "اتركه فارغًا ليبدأ الآن.",
    lastDay: "اليوم الأخير",
    lastDayHint: "يستمر حتى نهاية هذا اليوم بتوقيت UTC.",
    note: "السبب",
    noteHint: "يُحفظ في سجل التدقيق.",
    submit: "احفظ التواريخ",
    done: "حُفظت تواريخ عرض الإطلاق.",
    errors: { lastDayRequired: "اختر اليوم الأخير.", firstAfterLast: "يجب أن يكون اليوم الأول في اليوم الأخير أو قبله.", noteRequired: "اذكر السبب." },
  },
  endConfirm: {
    title: "إنهاء عرض الإطلاق الآن؟",
    body: "يدفع المشترون الجدد السعر الكامل من الآن، ولن تكتمل عمليات الدفع التي بدأت بالعرض ولم تُعتمد بعد. ومن اشترى بالعرض يحتفظ بأشهره المخفّضة.",
    reason: "السبب",
    confirm: "أنهِ العرض",
    done: "انتهى عرض الإطلاق.",
  },
  refused: {
    ends_in_past: "اليوم الأخير قد مضى.",
    starts_after_end: "اليوم الأول بعد اليوم الأخير.",
    too_far: "لا يمكن أن يتجاوز اليوم الأخير سنتين من الآن.",
    missing_plans: "تنقص خطة إطلاق في PayPal، فلا يمكن تشغيل العرض.",
    not_running: "لا يوجد عرض سارٍ.",
  },
  failed: { save: SAVE_FAILED, end: END_FAILED },
};

export const ADMIN_LAUNCH_COPY = { en, ar } as const;
