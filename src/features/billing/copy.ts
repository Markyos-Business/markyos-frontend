import { plural } from "@/lib/i18n/plural";
import type { BillingInterval } from "@/types";
import type { CancelReason, PromoRefusal, UpgradeReason } from "./types";
import type { StatusKey, HistoryStateKey } from "./utils/billing-state";
import type { BillingHistoryItem } from "./types";

/*
 * Billing words (billing epic, 22 Nov 2026), as keys in both languages. The
 * Arabic is a draft to align with «دليل نصوص الواجهة». Company accounts are
 * never told about clients or studios.
 */
type Copy = {
  /**
   * `date`: for resume, when the first charge lands ("18 Dec 2026").
   * `freeSite`: for free_site, the brand holding the account's free site.
   */
  reason: Record<UpgradeReason, { title: string; body: (brand: string, date?: string, freeSite?: string | null) => string; done: string }>;
  price: (amount: string) => string;
  terms: string;
  includes: {
    title: string;
    publish: string;
    badge: string;
    editors: string;
    brands: string;
    /** Pricing v5.2 (ticket 14 Dec 2026): the plan's AI limits, the guide password and the custom domain. */
    ai: (tool: "expert" | "section_copy" | "mockup" | "quick_check" | "ask", n: number) => string;
    password: string;
    domain: (account: boolean) => string;
  };
  /** Pricing v5.2: yearly billing, plans that cover the account, the launch offer and the trial. */
  v52: {
    interval: string;
    month: string;
    year: string;
    /** The price line: for one brand, or the whole account. */
    price: (amount: string, interval: BillingInterval, account: boolean) => string;
    termsYear: string;
    offer: (percent: number) => string;
    offerLine: (amount: string, months: number, regular: string) => string;
    codeMonthly: string;
    /** For an account plan, in place of `reason.billing` and `reason.brand_limit`. */
    subscribeTitle: string;
    subscribeBody: (brands: number | null) => string;
    limitBody: (brand: string, brands: number | null, count?: number) => string;
    /** For an account plan, in place of `reason.publish`, `reason.badge` and `reason.editor` (QA M4): one plan covers the brands. */
    accountReason: Record<"publish" | "badge" | "editor", (brand: string) => string>;
    includesBrands: (brands: number | null) => string;
    includesSeats: (people: number) => string;
    perYear: (amount: string) => string;
    trial: string;
    trialTitle: string;
    trialBody: (date: string | null) => string;
    trialEndedTitle: string;
    trialEndedBody: (date: string) => string;
    covered: string;
    /** The same, to a team member who doesn't own the plan. */
    coveredTeam: string;
    coveredBody: (brand: string, home: string | null) => string;
    coveredManage: string;
    over: (brand: string) => string;
    /** The server would refuse a checkout: a plan or a payment is already running on the account. */
    blocked: string;
    launchDiscount: (amount: string, until: string, regular: string) => string;
    /** The account's Billing page. */
    accountPlan: string;
    accountCovers: (covered: number, total: number) => string;
    accountNone: string;
    /** A brand's own plan, not the account's (a per-brand plan from before). */
    ownPlan: string;
    /** Plans bought before account plans, each on its own brand. */
    ownPlans: string;
    ownPlansHint: (n: number) => string;
    /** Where a plan's charge is, since offers, codes and yearly change it. */
    chargedOnTab: string;
    manage: string;
    seatsFull: string;
    /** Cancelling an account plan: every brand it covers moves to Free. */
    cancelOffer: (date: string | null) => string;
    cancelledBody: (date: string | null) => string;
  };
  state: {
    confirming: string;
    active: string;
    slow: string;
    keepWaiting: string;
    cancel: string;
    cancelAsk: string;
    cancelAskBody: string;
    cancelled: string;
    failed: string;
    refused: string;
  };
  /** brand_limit when an older account has several brands without a plan. */
  manyFree: (count: number, brand: string) => string;
  notOwner: string;
  unavailable: string;
  close: string;
  continue: string;
  /**
   * The first guideline site is free (25 Nov 2026): one unpaid brand per
   * account may be live, with the Made with Markyos badge. Every string here
   * names the server's answer (billing-state `freeSiteOf`).
   */
  freeSite: {
    /** Before publishing a brand that takes the free slot. */
    note: string;
    /** Another brand holds the slot; `name` null when the server doesn't say which. */
    taken: (name: string | null) => string;
    /** The brand's Billing tab and settings. */
    label: string;
    isThis: string;
    available: string;
    tabThis: (brand: string) => string;
    tabAvailable: (brand: string) => string;
    tabTaken: (brand: string, name: string | null) => string;
    /** Taking the free site offline frees the slot. */
    freed: string;
    /** An editor tried to publish an unpaid brand as the account's free site. */
    ownerOnly: string;
  };
  /** Promo codes in the upgrade modal and on the Billing tab (promo-codes-plan §3). */
  promo: {
    have: string;
    label: string;
    apply: string;
    applying: string;
    remove: (code: string) => string;
    applied: (code: string) => string;
    empty: string;
    failed: string;
    reasons: Record<PromoRefusal, string>;
    /** The price with a code: months null = for as long as the plan runs, 1 = the first month only. */
    price: (first: string, regular: string, months: number | null) => string;
    /** The Billing tab's line; `until` null = for as long as the plan runs. */
    discount: (code: string, amount: string, until: string | null, regular: string) => string;
  };
  /** The Billing tab in brand settings (billing epic 3.3). */
  tab: {
    label: string;
    description: (brand: string) => string;
    planTitle: string;
    plan: string;
    noPlan: string;
    planName: (type: string) => string;
    pass: string;
    status: string;
    statuses: Record<StatusKey, string>;
    amount: string;
    perMonth: (amount: string) => string;
    nextCharge: string;
    accessUntil: string;
    payer: string;
    freeBody: (brand: string) => string;
    subscribe: string;
    updatePayment: string;
    cancel: string;
    resume: string;
    reactivate: string;
    reactivating: string;
    reactivated: string;
    reactivateFailed: string;
    /** Reactivated, PayPal not paid yet (money first). */
    reactivatedWaiting: string;
    awaitingBody: (brand: string) => string;
    resumesOn: string;
    queuedTitle: string;
    queuedBody: (brand: string, date: string | null) => string;
    failedTitle: string;
    failedBody: (date: string | null) => string;
    suspendedTitle: string;
    suspendedBody: (brand: string) => string;
    cancelledTitle: string;
    cancelledBody: (brand: string, date: string | null) => string;
    legacy: string;
    /** A plan an admin gave (provider "comp"): shown, nothing to manage. */
    compName: string;
    compUntil: (date: string) => string;
    /** D2: the account type changed; the price moves at renewal. */
    pendingTitle: string;
    /** `price` already says "a month" or "a year". */
    pendingBody: (date: string | null, price: string, type: string) => string;
    approveBody: string;
    approve: string;
    loadFailed: string;
    retry: string;
    codes: { nothing_to_resume: string; nothing_to_reactivate: string };
    history: {
      title: string;
      date: string;
      type: string;
      amount: string;
      status: string;
      empty: string;
      receipts: string;
      kinds: Record<BillingHistoryItem["kind"], string>;
      states: Record<HistoryStateKey, string>;
    };
  };
  /** Cancelling at the period end (billing epic 3.4). */
  cancelFlow: {
    title: (brand: string) => string;
    description: string;
    /** For a subscription on a brand already back on Free (suspended after the grace). */
    descriptionFree: string;
    reasonLabel: string;
    reasonRequired: string;
    reasons: Record<CancelReason, string>;
    noteLabel: string;
    keep: string;
    continue: string;
    back: string;
    offerTitle: string;
    offer: (date: string | null) => string;
    offerFree: (brand: string) => string;
    confirm: string;
    cancelling: string;
    done: (date: string | null) => string;
    doneFree: string;
    failed: string;
  };
  /** Ownership can't move while a plan is active (D4, billing epic 3.6). */
  transfer: { title: string; body: (brand: string) => string; action: string; close: string };
  /** Pricing v5.2: the brand carries the account plan and is the account's only brand, so the plan has nowhere to move. */
  carries: { title: string; body: (brand: string) => string; action: string; close: string };
  /** Deleting a brand that can still charge, or whose account plan has nowhere to move. */
  remove: { title: string; body: (brand: string) => string; carriesBody: (brand: string) => string };
  /** In every brand page after a failed payment (D6, billing epic 3.2). */
  banner: { failed: (brand: string, date: string) => string; action: string };
};

/** "Your free site is <name>…": the wording the owner decided (25 Nov 2026). */
const enTaken = (name: string | null) =>
  name
    ? `Your free site is ${name}. Unpublish it, or subscribe to publish this one.`
    : "Your free site is live on another brand. Unpublish it, or subscribe to publish this one.";
const arTaken = (name: string | null) =>
  name ? `موقعك المجاني هو «\u2068${name}\u2069». أوقف نشره، أو اشترك لنشر هذه العلامة.` : "موقعك المجاني منشور لعلامة أخرى. أوقف نشره، أو اشترك لنشر هذه العلامة.";

const en: Copy = {
  reason: {
    publish: {
      title: "Publishing needs a plan",
      body: (b) => `Subscribe ${b} to put its guideline site live. You can keep building it for free.`,
      done: "Continue publishing",
    },
    free_site: {
      title: "Your free site is in use",
      body: (_b, _d, free) => enTaken(free ?? null),
      done: "Continue publishing",
    },
    badge: {
      title: "Removing the badge needs a plan",
      body: (b) => `A subscribed brand can hide the Made with Markyos badge. Subscribe ${b} to switch it off.`,
      done: "Done",
    },
    editor: {
      title: "More editors need a plan",
      body: (b) => `${b} has no plan, and its editor room is used. Subscribe ${b} to add editors, or add them as viewers.`,
      done: "Continue",
    },
    brand_limit: {
      title: "Subscribe to add another brand",
      body: (b) => `Your account has one brand without a plan: ${b}. Subscribe it to add another.`,
      done: "Add a brand",
    },
    billing: {
      title: "Subscribe this brand",
      body: (b) => `A monthly plan for ${b}.`,
      done: "Done",
    },
    resume: {
      title: "Resume the plan",
      body: (b, date) =>
        date
          ? `Resume the plan for ${b} with PayPal. The first charge is on ${date}; nothing is charged before then.`
          : `Resume the plan for ${b} with PayPal. Nothing is charged before the paid period ends.`,
      done: "Done",
    },
  },
  price: (amount) => `${amount} a month, for this brand`,
  terms: "Billed monthly through PayPal. Cancel any time; access lasts to the end of the month you paid for.",
  includes: {
    title: "With a plan",
    publish: "The guideline site goes live",
    badge: "No Made with Markyos badge",
    editors: "Editors on this brand",
    brands: "Room for another brand without a plan",
    ai: (tool, n) => {
      const count = n.toLocaleString("en");
      return {
        expert: `Nabeeh: ${count} answers a month`,
        section_copy: `AI section copy: ${count} a month`,
        mockup: `AI mockups: ${count} a month`,
        quick_check: `Tone checks: ${count} a month`,
        ask: `Ask the Brand: ${count} questions a month`,
      }[tool];
    },
    password: "A password on the guideline site",
    domain: (account) => (account ? "A custom domain for each brand, until handoff" : "A custom domain for this brand"),
  },
  v52: {
    interval: "Billing",
    month: "Monthly",
    year: "Yearly",
    price: (amount, interval, account) => `${amount} a ${interval}, for ${account ? "your account" : "this brand"}`,
    termsYear: "Billed yearly through PayPal. Cancel any time; access lasts to the end of the year you paid for.",
    offer: (percent) => `Launch offer: ${percent}% off`,
    offerLine: (amount, months, regular) => `${amount} a month for ${plural("en", months, { one: "{n} month", other: "{n} months" })}, then ${regular} a month`,
    codeMonthly: "Promo codes apply to monthly billing.",
    subscribeTitle: "Choose a plan",
    subscribeBody: (n) => (n === null ? "One plan covers all your brands." : `One plan covers your brands, up to ${n}.`),
    limitBody: (b, n, count = 1) => {
      const have = count > 1 ? `Your account has ${count} brands without a plan, including ${b}.` : `Your account has one brand without a plan: ${b}.`;
      return `${have} ${n === null ? "A plan covers all your brands." : `A plan covers up to ${n} brands.`}`;
    },
    accountReason: {
      publish: (b) => `Choose a plan to put ${b}'s guideline site live. One plan covers your brands, and you can keep building for free.`,
      badge: (b) => `With a plan, your brands can hide the Made with Markyos badge. Choose one to switch it off on ${b}.`,
      editor: () => "Your account has no plan, and its editor room is used. Choose a plan to add editors across your brands, or add them as viewers.",
    },
    includesBrands: (n) => (n === null ? "All your brands" : `Up to ${n} brands`),
    includesSeats: (n) => `${n} people: you and ${plural("en", n - 1, { one: "{n} editor", other: "{n} editors" })} across your brands`,
    perYear: (a) => `${a} a year`,
    trial: "Trial",
    trialTitle: "Your trial is running",
    trialBody: (d) =>
      d
        ? `Until ${d} this account has its plan's AI limits. Choose a plan to keep them and to add brands and editors.`
        : "This account has its plan's AI limits for now. Choose a plan to keep them and to add brands and editors.",
    trialEndedTitle: "Your trial has ended",
    trialEndedBody: (d) =>
      `It ended on ${d}. This account is on Free now: Free's AI limits, one brand without a plan, and the Made with Markyos badge. Choose a plan to get your plan's features back.`,
    covered: "Covered by your plan",
    coveredTeam: "Covered by the owner's plan",
    coveredBody: (b, home) => (home ? `Your account's plan covers ${b}. It is managed from ${home}.` : `The account's plan covers ${b}.`),
    coveredManage: "Manage the plan",
    over: (b) => `Your plan covers fewer brands than you own, and ${b} is beyond them.`,
    blocked: "Your account already has a plan or a payment in progress. Manage it from its brand's Billing tab.",
    launchDiscount: (a, until, regular) => `Launch offer: ${a} a month until ${until}, then ${regular} a month`,
    accountPlan: "Plan",
    accountCovers: (n, of) => `Covers ${n} of ${plural("en", of, { one: "{n} brand", other: "{n} brands" })}`,
    accountNone: "No plan yet. Choose one to add brands and editors.",
    ownPlan: "Own plan",
    ownPlans: "Brand plans from before",
    ownPlansHint: (n) => `${plural("en", n, { one: "{n} brand has", other: "{n} brands have" })} a plan of its own, managed from its Billing tab.`,
    chargedOnTab: "What each plan charges is on its brand's Billing tab.",
    manage: "Manage billing",
    seatsFull: "All your account's seats are taken. Add people as a viewer or client, or use someone who already edits another of your brands.",
    cancelOffer: (d) =>
      `Your plan stays until ${d ?? "the end of the paid period"} either way. Cancelling stops the next charge, and every brand it covers moves to Free after that. You can resume before then.`,
    cancelledBody: (d) =>
      d ? `Your brands keep the plan until ${d}, then move to Free. Resume before then to keep it.` : "Your brands keep the plan to the end of the paid period, then move to Free.",
  },
  state: {
    confirming: "Confirming with PayPal…",
    active: "Subscribed. The plan is active.",
    slow: "PayPal is still confirming. You can close this and carry on: the plan activates on its own, and the brand updates when it does.",
    keepWaiting: "Keep waiting",
    cancel: "Cancel the subscription",
    cancelAsk: "Cancel this subscription?",
    cancelAskBody: "PayPal stops it and nothing more is charged. The brand stays without a plan.",
    cancelled: "The subscription was cancelled. Nothing more will be charged.",
    failed: "The subscription couldn't be confirmed. Nothing was granted; try again or contact us.",
    refused: "PayPal's terms didn't match ours, so this subscription grants nothing and will be cancelled. Contact us if you were charged.",
  },
  manyFree: (n, b) => `Your account has ${n} brands without a plan, and each needs one before you add another. Start with ${b}.`,
  notOwner: "Only the brand's owner can subscribe. Ask them to subscribe this brand.",
  unavailable: "PayPal payments aren't set up yet.",
  close: "Close",
  continue: "Continue",
  freeSite: {
    note: "Your first guideline site is free. It shows the Made with Markyos badge.",
    taken: enTaken,
    label: "Guideline site",
    isThis: "Free site",
    available: "Free to publish",
    tabThis: (b) => `${b} is your account's free site: its guideline site is live with the Made with Markyos badge. Subscribe to remove the badge and add editors.`,
    tabAvailable: (b) => `${b} has no plan. Your first guideline site is free and shows the Made with Markyos badge, so ${b} can publish now. Subscribe to remove the badge and add editors.`,
    tabTaken: (b, n) => `${b} has no plan. ${enTaken(n)}`,
    freed: "Your free site can now go to another brand.",
    ownerOnly: "Not published: only the brand's owner can publish it as the account's free site. Ask them to publish it, or subscribe.",
  },
  promo: {
    have: "Have a code?",
    label: "Promo code",
    apply: "Apply",
    applying: "Checking…",
    remove: (c) => `Remove code ${c}`,
    applied: (c) => `Code ${c} applied.`,
    empty: "Enter a code.",
    failed: "Couldn't check the code. Try again.",
    reasons: {
      expired: "This code has expired.",
      used_up: "This code has been used up.",
      wrong_type: "This code isn't for this account type.",
      not_first_purchase: "This code is for first purchases only.",
      inactive: "This code is no longer active.",
      already_redeemed: "You've already used this code.",
      unknown: "This code isn't valid. Check it and try again.",
    },
    price: (first, regular, months) =>
      months === null
        ? `${first} a month`
        : months === 1
          ? `${first} for the first month, then ${regular} a month`
          : `${first} a month for ${plural("en", months, { one: "{n} month", other: "{n} months" })}, then ${regular} a month`,
    discount: (code, amount, until, regular) =>
      until ? `Discount ${code}: ${amount} until ${until}, then ${regular} a month` : `Discount ${code}: ${amount} a month`,
  },
  tab: {
    label: "Billing",
    description: (b) => `The plan and payments for ${b}.`,
    planTitle: "Plan",
    plan: "Plan",
    noPlan: "No plan",
    planName: (type) => `${type} plan`,
    pass: "Project Pass",
    status: "Status",
    statuses: {
      active: "Active",
      pending: "Waiting for PayPal",
      paymentFailed: "Payment failed",
      awaitingPayment: "Waiting for payment",
      suspended: "Suspended",
      cancelled: "Cancelled",
      ended: "Ended",
      none: "No plan",
    },
    amount: "Amount",
    perMonth: (a) => `${a} a month`,
    nextCharge: "Next charge",
    accessUntil: "Access until",
    payer: "PayPal account",
    freeBody: (b) => `${b} has no plan. Subscribe to put its guideline site live and add editors.`,
    subscribe: "Subscribe",
    updatePayment: "Update payment method",
    cancel: "Cancel plan",
    resume: "Resume plan",
    reactivate: "Reactivate",
    reactivating: "Reactivating…",
    reactivated: "The plan is active again.",
    reactivateFailed: "Couldn't reactivate the plan. Try again.",
    reactivatedWaiting: "Reactivated. The plan returns once PayPal collects the payment.",
    awaitingBody: (b) => `Reactivated. ${b} returns to its plan once PayPal collects the payment.`,
    resumesOn: "Resumes on",
    queuedTitle: "The plan is resumed",
    queuedBody: (b, d) =>
      d ? `The first charge is on ${d}. Until then ${b} keeps the time already paid for.` : `${b} keeps the time already paid for, then the plan carries on.`,
    failedTitle: "The last payment failed",
    failedBody: (d) => (d ? `Update the payment method by ${d} to keep the plan.` : "Update the payment method to keep the plan."),
    suspendedTitle: "The plan was suspended",
    suspendedBody: (b) => `PayPal couldn't collect the payment, so ${b} is on Free now. Reactivate to have PayPal try again; the plan returns once the payment goes through.`,
    cancelledTitle: "The plan is cancelled",
    cancelledBody: (b, d) =>
      d ? `${b} keeps the plan until ${d}, then moves to Free. Resume before then to keep it.` : `${b} keeps the plan to the end of the paid period, then moves to Free.`,
    legacy: "This plan was bought before payments moved to PayPal. It stays active until 31 Dec 2026; contact us to cancel it sooner.",
    compName: "Complimentary plan",
    compUntil: (d) => `Complimentary plan until ${d}`,
    pendingTitle: "The price changes at renewal",
    pendingBody: (d, a, type) => (d ? `From ${d} this plan is ${a} (${type}).` : `From the next renewal this plan is ${a} (${type}).`),
    approveBody: "PayPal asks you to approve the new price before it charges it.",
    approve: "Approve the new price at PayPal",
    loadFailed: "Couldn't load billing for this brand.",
    retry: "Try again",
    codes: { nothing_to_resume: "There's nothing to resume on this brand.", nothing_to_reactivate: "There's nothing to reactivate on this brand." },
    history: {
      title: "Payment history",
      date: "Date",
      type: "Type",
      amount: "Amount",
      status: "Status",
      empty: "No payments yet.",
      receipts: "PayPal emails a receipt for every payment.",
      kinds: { sale: "Payment", refund: "Refund", reversal: "Reversal", dispute: "Dispute" },
      states: { completed: "Completed", pending: "Pending", refunded: "Refunded", reversed: "Reversed", failed: "Failed", open: "Open", other: "Other" },
    },
  },
  cancelFlow: {
    title: (b) => `Cancel the plan for ${b}`,
    description: "The plan stays until the end of the period you paid for.",
    descriptionFree: "Cancelling stops PayPal from charging this subscription.",
    reasonLabel: "Why are you cancelling?",
    reasonRequired: "Choose a reason.",
    reasons: {
      too_expensive: "It costs too much",
      not_using: "Not using it enough",
      missing_feature: "A feature is missing",
      switching: "Moving to another tool",
      other: "Something else",
    },
    noteLabel: "Anything to add?",
    keep: "Keep plan",
    continue: "Continue",
    back: "Back",
    offerTitle: "Before you cancel",
    offer: (d) =>
      `Your plan stays until ${d ?? "the end of the paid period"} either way. Cancelling stops the next charge, and the brand moves to Free after that. You can resume before then.`,
    offerFree: (b) => `Cancelling stops PayPal from charging this subscription. ${b} stays on Free.`,
    confirm: "Cancel at period end",
    cancelling: "Cancelling…",
    done: (d) => (d ? `The plan is cancelled. Access lasts until ${d}.` : "The plan is cancelled. Access lasts to the end of the paid period."),
    doneFree: "The subscription is cancelled. Nothing more will be charged.",
    failed: "Couldn't cancel the plan. Try again.",
  },
  transfer: {
    title: "Cancel the subscription first",
    body: (b) => `${b} has a subscription that can still charge, so ownership can't move yet. Cancel it at the end of its period, then make the new owner.`,
    action: "Cancel at period end",
    close: "Close",
  },
  carries: {
    title: "Add another brand first",
    body: (b) => `${b} carries your account's plan and is your only brand, so the plan has nowhere to move. Add another brand, then transfer this one.`,
    action: "Add a brand",
    close: "Close",
  },
  remove: {
    title: "Cancel the subscription first",
    body: (b) => `${b} has a subscription that can still charge, so it can't be deleted yet. Cancel it, then delete the brand.`,
    carriesBody: (b) => `${b} carries your account's plan and is your only brand, so the plan has nowhere to move. Add another brand, then delete this one.`,
  },
  banner: {
    failed: (b, d) => `The last payment for ${b} failed. Update the payment method by ${d} to keep the plan.`,
    action: "Open billing",
  },
};

const ar: Copy = {
  reason: {
    publish: {
      title: "النشر يحتاج إلى خطة",
      body: (b) => `اشترك في خطة لـ«${b}» لينشر موقع دليلها. يمكنك مواصلة بنائها مجانًا.`,
      done: "متابعة النشر",
    },
    free_site: {
      title: "موقعك المجاني مستخدم",
      body: (_b, _d, free) => arTaken(free ?? null),
      done: "متابعة النشر",
    },
    badge: {
      title: "إخفاء الشارة يحتاج إلى خطة",
      body: (b) => `العلامة المشتركة تستطيع إخفاء شارة «صُنع بماركيوس». اشترك لـ«${b}» لإخفائها.`,
      done: "تم",
    },
    editor: {
      title: "المزيد من المحررين يحتاج إلى خطة",
      body: (b) => `«\u2068${b}\u2069» بلا خطة، وقد امتلأت مقاعد محرريها. اشترك لـ«\u2068${b}\u2069» لإضافة محررين، أو أضفهم كمشاهدين.`,
      done: "متابعة",
    },
    brand_limit: {
      title: "اشترك لإضافة علامة أخرى",
      body: (b) => `في حسابك علامة واحدة بلا خطة: «${b}». اشترك لها لتضيف علامة أخرى.`,
      done: "إضافة علامة",
    },
    billing: {
      title: "اشترك لهذه العلامة",
      body: (b) => `خطة شهرية لـ«${b}».`,
      done: "تم",
    },
    resume: {
      title: "استئناف الخطة",
      body: (b, date) =>
        date
          ? `استأنف خطة «${b}» عبر PayPal. أول دفعة في ${date}، ولا يُحصَّل شيء قبل ذلك.`
          : `استأنف خطة «${b}» عبر PayPal. لا يُحصَّل شيء قبل نهاية الفترة المدفوعة.`,
      done: "تم",
    },
  },
  price: (amount) => `${amount} شهريًا، لهذه العلامة`,
  terms: "تُدفع شهريًا عبر PayPal. ألغِ متى شئت، ويبقى الوصول حتى نهاية الشهر المدفوع.",
  includes: {
    title: "مع الخطة",
    publish: "يُنشر موقع الدليل",
    badge: "بلا شارة «صُنع بماركيوس»",
    editors: "محررون لهذه العلامة",
    brands: "مكان لعلامة أخرى بلا خطة",
    ai: (tool, n) => {
      const count = n.toLocaleString("en");
      return {
        expert: `نبيه: ${count} إجابة شهريًا`,
        section_copy: `نصوص الأقسام بالذكاء الاصطناعي: ${count} شهريًا`,
        mockup: `نماذج العرض بالذكاء الاصطناعي: ${count} شهريًا`,
        quick_check: `فحص النبرة: ${count} فحص شهريًا`,
        ask: `اسأل علامتك: ${count} سؤال شهريًا`,
      }[tool];
    },
    password: "كلمة مرور لموقع الدليل",
    domain: (account) => (account ? "نطاق خاص لكل علامة حتى التسليم" : "نطاق خاص لهذه العلامة"),
  },
  v52: {
    interval: "الفوترة",
    month: "شهرية",
    year: "سنوية",
    price: (amount, interval, account) => `${amount} ${interval === "year" ? "سنويًا" : "شهريًا"}، ${account ? "لحسابك" : "لهذه العلامة"}`,
    termsYear: "تُدفع سنويًا عبر PayPal. ألغِ متى شئت، ويبقى الوصول حتى نهاية السنة المدفوعة.",
    offer: (percent) => `عرض الإطلاق: خصم ${percent}%`,
    offerLine: (amount, months, regular) =>
      `${amount} شهريًا لمدة ${plural("ar", months, { one: "شهر واحد", two: "شهرين", few: "{n} أشهر", other: "{n} شهرًا" })}، ثم ${regular} شهريًا`,
    codeMonthly: "تنطبق رموز الخصم على الفوترة الشهرية.",
    subscribeTitle: "اختر خطة",
    subscribeBody: (n) =>
      n === null ? "خطة واحدة تشمل كل علاماتك." : `خطة واحدة تشمل علاماتك، حتى ${plural("ar", n, { one: "علامة واحدة", two: "علامتين", few: "{n} علامات", other: "{n} علامة" })}.`,
    limitBody: (b, n, count = 1) => {
      const have =
        count > 1
          ? `في حسابك ${plural("ar", count, { one: "علامة واحدة", two: "علامتان", few: "{n} علامات", other: "{n} علامة" })} بلا خطة، منها «\u2068${b}\u2069».`
          : `في حسابك علامة واحدة بلا خطة: «\u2068${b}\u2069».`;
      return `${have} ${n === null ? "تشمل الخطة كل علاماتك." : `تشمل الخطة حتى ${plural("ar", n, { one: "علامة واحدة", two: "علامتين", few: "{n} علامات", other: "{n} علامة" })}.`}`;
    },
    accountReason: {
      publish: (b) => `اختر خطة لينشر موقع دليل «\u2068${b}\u2069». خطة واحدة تشمل علاماتك، ويمكنك مواصلة البناء مجانًا.`,
      badge: (b) => `بخطة تستطيع علاماتك إخفاء شارة «صُنع بماركيوس». اختر خطة لإخفائها عن «\u2068${b}\u2069».`,
      editor: () => "حسابك بلا خطة، وقد امتلأت مقاعد المحررين. اختر خطة لتضيف محررين في كل علاماتك، أو أضفهم كمشاهدين.",
    },
    includesBrands: (n) =>
      n === null ? "كل علاماتك" : `حتى ${plural("ar", n, { one: "علامة واحدة", two: "علامتين", few: "{n} علامات", other: "{n} علامة" })}`,
    includesSeats: (n) =>
      `${plural("ar", n, { two: "شخصان", few: "{n} أشخاص", other: "{n} شخصًا" })}: أنت و${plural("ar", n - 1, { one: "محرر واحد", two: "محرران", few: "{n} محررين", other: "{n} محررًا" })} في كل علاماتك`,
    perYear: (a) => `${a} سنويًا`,
    trial: "تجربة",
    trialTitle: "تجربتك جارية",
    trialBody: (d) =>
      d
        ? `حتى ${d} لهذا الحساب حدود الذكاء الاصطناعي في خطته. اختر خطة لتحتفظ بها ولتضيف علامات ومحررين.`
        : "لهذا الحساب الآن حدود الذكاء الاصطناعي في خطته. اختر خطة لتحتفظ بها ولتضيف علامات ومحررين.",
    trialEndedTitle: "انتهت تجربتك",
    trialEndedBody: (d) =>
      `انتهت في ${d}. حسابك الآن على الخطة المجانية: حدود الذكاء الاصطناعي فيها، وعلامة واحدة بلا خطة، وشارة «صُنع بماركيوس». اختر خطة لتستعيد مزايا خطتك.`,
    covered: "مشمولة بخطتك",
    coveredTeam: "مشمولة بخطة المالك",
    coveredBody: (b, home) => (home ? `تشمل خطة حسابك «\u2068${b}\u2069»، وتُدار من «\u2068${home}\u2069».` : `تشمل خطة الحساب «\u2068${b}\u2069».`),
    coveredManage: "إدارة الخطة",
    over: (b) => `تشمل خطتك عددًا من العلامات أقل مما تملك، و«\u2068${b}\u2069» خارج هذا العدد.`,
    blocked: "لدى حسابك خطة أو دفعة قيد التنفيذ. أدِرها من تبويب الفوترة لعلامتها.",
    launchDiscount: (a, until, regular) => `عرض الإطلاق: ${a} شهريًا حتى ${until}، ثم ${regular} شهريًا`,
    accountPlan: "الخطة",
    accountCovers: (n, of) => `تشمل ${n} من ${plural("ar", of, { one: "علامة واحدة", two: "علامتين", few: "{n} علامات", other: "{n} علامة" })}`,
    accountNone: "لا توجد خطة بعد. اختر خطة لتضيف علامات ومحررين.",
    ownPlan: "خطة خاصة بها",
    ownPlans: "خطط علامات سابقة",
    ownPlansHint: (n) => `${plural("ar", n, { one: "لدى علامة واحدة", two: "لدى علامتين", few: "لدى {n} علامات", other: "لدى {n} علامة" })} خطة خاصة بها، تُدار من تبويب الفوترة لكل علامة.`,
    chargedOnTab: "قيمة كل خطة في تبويب الفوترة لعلامتها.",
    manage: "إدارة الفوترة",
    seatsFull: "امتلأت كل مقاعد حسابك. أضف الأشخاص كمشاهدين أو عملاء، أو اختر من يحرّر علامة أخرى لك.",
    cancelOffer: (d) =>
      `تبقى خطتك حتى ${d ?? "نهاية الفترة المدفوعة"} في الحالتين. يوقف الإلغاء الدفعة التالية، وتنتقل كل العلامات التي تشملها بعدها إلى الخطة المجانية، ويمكنك استئنافها قبل ذلك.`,
    cancelledBody: (d) =>
      d ? `تبقى الخطة لعلاماتك حتى ${d}، ثم تنتقل إلى الخطة المجانية. استأنفها قبل ذلك للاحتفاظ بها.` : "تبقى الخطة لعلاماتك حتى نهاية الفترة المدفوعة، ثم تنتقل إلى الخطة المجانية.",
  },
  state: {
    confirming: "جارٍ التأكيد مع PayPal…",
    active: "تم الاشتراك. الخطة مفعّلة.",
    slow: "لا يزال PayPal يؤكد الاشتراك. يمكنك الإغلاق والمتابعة: تتفعّل الخطة تلقائيًا وتتحدّث العلامة عندها.",
    keepWaiting: "مواصلة الانتظار",
    cancel: "إلغاء الاشتراك",
    cancelAsk: "أتريد إلغاء هذا الاشتراك؟",
    cancelAskBody: "يوقفه PayPal ولن يُحصَّل أي مبلغ آخر، وتبقى العلامة بلا خطة.",
    cancelled: "أُلغي الاشتراك. لن تُحصَّل أي مبالغ أخرى.",
    failed: "تعذّر تأكيد الاشتراك. لم يُمنح شيء؛ حاول مجددًا أو تواصل معنا.",
    refused: "شروط PayPal لم تطابق شروطنا، فلا يمنح هذا الاشتراك شيئًا وسيُلغى. تواصل معنا إن خُصم منك مبلغ.",
  },
  manyFree: (n, b) =>
    `في حسابك ${plural("ar", n, { one: "علامة واحدة", two: "علامتان", few: "{n} علامات", many: "{n} علامة", other: "{n} علامة" })} بلا خطة، وتحتاج كل منها إلى خطة قبل إضافة علامة أخرى. ابدأ بـ«${b}».`,
  notOwner: "وحده مالك العلامة يستطيع الاشتراك. اطلب منه الاشتراك لهذه العلامة.",
  unavailable: "الدفع عبر PayPal غير مُعدّ بعد.",
  close: "إغلاق",
  continue: "متابعة",
  freeSite: {
    note: "موقع دليلك الأول مجاني، وتظهر عليه شارة «صُنع بماركيوس».",
    taken: arTaken,
    label: "موقع الدليل",
    isThis: "موقع مجاني",
    available: "النشر مجاني",
    tabThis: (b) => `«${b}» هي موقعك المجاني: موقع دليلها منشور وتظهر عليه شارة «صُنع بماركيوس». اشترك لإزالة الشارة وإضافة محررين.`,
    tabAvailable: (b) => `لا توجد خطة لـ«${b}». موقع دليلك الأول مجاني وتظهر عليه شارة «صُنع بماركيوس»، فيمكنك نشر «${b}» الآن. اشترك لإزالة الشارة وإضافة محررين.`,
    tabTaken: (b, n) => `لا توجد خطة لـ«${b}». ${arTaken(n)}`,
    freed: "يمكن الآن نقل موقعك المجاني إلى علامة أخرى.",
    ownerOnly: "لم يُنشر الدليل: وحده مالك العلامة يمكنه نشرها موقعًا مجانيًا للحساب. اطلب منه نشرها، أو اشترك.",
  },
  promo: {
    have: "لديك رمز خصم؟",
    label: "رمز الخصم",
    apply: "تطبيق",
    applying: "جارٍ التحقق…",
    remove: (c) => `إزالة الرمز ${c}`,
    applied: (c) => `طُبّق الرمز ${c}.`,
    empty: "أدخل الرمز.",
    failed: "تعذّر التحقق من الرمز. حاول مرة أخرى.",
    reasons: {
      expired: "انتهت صلاحية هذا الرمز.",
      used_up: "استُنفدت مرات استخدام هذا الرمز.",
      wrong_type: "هذا الرمز لا ينطبق على نوع حسابك.",
      not_first_purchase: "هذا الرمز للاشتراك الأول فقط.",
      inactive: "هذا الرمز لم يعد مفعّلًا.",
      already_redeemed: "سبق أن استخدمت هذا الرمز.",
      unknown: "هذا الرمز غير صالح. تحقّق منه وحاول مرة أخرى.",
    },
    price: (first, regular, months) =>
      months === null
        ? `${first} شهريًا`
        : months === 1
          ? `${first} للشهر الأول، ثم ${regular} شهريًا`
          : `${first} شهريًا لمدة ${plural("ar", months, { two: "شهرين", few: "{n} أشهر", other: "{n} شهرًا" })}، ثم ${regular} شهريًا`,
    discount: (code, amount, until, regular) =>
      until ? `خصم ${code}: ${amount} حتى ${until}، ثم ${regular} شهريًا` : `خصم ${code}: ${amount} شهريًا`,
  },
  tab: {
    label: "الفوترة",
    description: (b) => `خطة «${b}» ومدفوعاتها.`,
    planTitle: "الخطة",
    plan: "الخطة",
    noPlan: "بلا خطة",
    planName: (type) => `خطة ${type}`,
    pass: "تصريح المشروع",
    status: "الحالة",
    statuses: {
      active: "مفعّلة",
      pending: "بانتظار PayPal",
      paymentFailed: "تعذّر الدفع",
      awaitingPayment: "بانتظار الدفع",
      suspended: "موقوفة",
      cancelled: "ملغاة",
      ended: "منتهية",
      none: "بلا خطة",
    },
    amount: "المبلغ",
    perMonth: (a) => `${a} شهريًا`,
    nextCharge: "الدفعة التالية",
    accessUntil: "الوصول متاح حتى",
    payer: "حساب PayPal",
    freeBody: (b) => `لا توجد خطة لـ«${b}». اشترك لنشر موقع دليلها وإضافة محررين.`,
    subscribe: "اشترك",
    updatePayment: "تحديث وسيلة الدفع",
    cancel: "إلغاء الخطة",
    resume: "استئناف الخطة",
    reactivate: "إعادة التفعيل",
    reactivating: "جارٍ إعادة التفعيل…",
    reactivated: "عادت الخطة مفعّلة.",
    reactivateFailed: "تعذّرت إعادة تفعيل الخطة. حاول مرة أخرى.",
    reactivatedWaiting: "أُعيد التفعيل. تعود الخطة حين يحصّل PayPal الدفعة.",
    awaitingBody: (b) => `أُعيد التفعيل. تعود «${b}» إلى خطتها حين يحصّل PayPal الدفعة.`,
    resumesOn: "تُستأنف في",
    queuedTitle: "استُؤنفت الخطة",
    queuedBody: (b, d) =>
      d ? `أول دفعة في ${d}، وحتى ذلك الحين تبقى لـ«${b}» الفترة المدفوعة.` : `تبقى لـ«${b}» الفترة المدفوعة، ثم تستمر الخطة.`,
    failedTitle: "تعذّر الدفع الأخير",
    failedBody: (d) => (d ? `حدّث وسيلة الدفع بحلول ${d} للاحتفاظ بالخطة.` : "حدّث وسيلة الدفع للاحتفاظ بالخطة."),
    suspendedTitle: "أُوقفت الخطة",
    suspendedBody: (b) => `تعذّر على PayPal تحصيل الدفعة، فعادت «${b}» إلى الخطة المجانية. أعد التفعيل ليحاول PayPal مجددًا، وتعود الخطة حين تتم الدفعة.`,
    cancelledTitle: "الخطة ملغاة",
    cancelledBody: (b, d) =>
      d ? `تبقى الخطة لـ«${b}» حتى ${d}، ثم تنتقل إلى الخطة المجانية. استأنفها قبل ذلك للاحتفاظ بها.` : `تبقى الخطة لـ«${b}» حتى نهاية الفترة المدفوعة، ثم تنتقل إلى الخطة المجانية.`,
    legacy: "اشتُريت هذه الخطة قبل انتقال الدفع إلى PayPal، وتبقى مفعّلة حتى 31 ديسمبر 2026. تواصل معنا لإلغائها قبل ذلك.",
    compName: "خطة مُهداة",
    compUntil: (d) => `خطة مُهداة حتى ${d}`,
    pendingTitle: "يتغيّر السعر عند التجديد",
    pendingBody: (d, a, type) => (d ? `ابتداءً من ${d} يصبح سعر هذه الخطة ${a} (${type}).` : `ابتداءً من التجديد القادم يصبح سعر هذه الخطة ${a} (${type}).`),
    approveBody: "يطلب منك PayPal الموافقة على السعر الجديد قبل أن يحصّله.",
    approve: "الموافقة على السعر الجديد في PayPal",
    loadFailed: "تعذّر تحميل الفوترة لهذه العلامة.",
    retry: "إعادة المحاولة",
    codes: { nothing_to_resume: "لا يوجد ما يُستأنف في هذه العلامة.", nothing_to_reactivate: "لا يوجد ما يُعاد تفعيله في هذه العلامة." },
    history: {
      title: "سجل المدفوعات",
      date: "التاريخ",
      type: "النوع",
      amount: "المبلغ",
      status: "الحالة",
      empty: "لا توجد مدفوعات بعد.",
      receipts: "يرسل PayPal إيصالًا إلى بريدك عن كل دفعة.",
      kinds: { sale: "دفعة", refund: "استرداد", reversal: "عكس دفعة", dispute: "نزاع" },
      states: { completed: "مكتملة", pending: "قيد المعالجة", refunded: "مستردة", reversed: "معكوسة", failed: "فاشلة", open: "مفتوح", other: "أخرى" },
    },
  },
  cancelFlow: {
    title: (b) => `إلغاء خطة «${b}»`,
    description: "تبقى الخطة حتى نهاية الفترة المدفوعة.",
    descriptionFree: "يوقف الإلغاء تحصيل PayPal لهذا الاشتراك.",
    reasonLabel: "لماذا تلغي الخطة؟",
    reasonRequired: "اختر سببًا.",
    reasons: {
      too_expensive: "التكلفة مرتفعة",
      not_using: "لا أستخدمها بما يكفي",
      missing_feature: "تنقصها ميزة أحتاجها",
      switching: "سأنتقل إلى أداة أخرى",
      other: "سبب آخر",
    },
    noteLabel: "هل من شيء تضيفه؟",
    keep: "إبقاء الخطة",
    continue: "متابعة",
    back: "رجوع",
    offerTitle: "قبل الإلغاء",
    offer: (d) =>
      `تبقى خطتك حتى ${d ?? "نهاية الفترة المدفوعة"} في الحالتين. يوقف الإلغاء الدفعة التالية، وتنتقل العلامة بعدها إلى الخطة المجانية، ويمكنك استئنافها قبل ذلك.`,
    offerFree: (b) => `يوقف الإلغاء تحصيل PayPal لهذا الاشتراك، وتبقى «${b}» على الخطة المجانية.`,
    confirm: "إلغاء عند نهاية الفترة",
    cancelling: "جارٍ الإلغاء…",
    done: (d) => (d ? `أُلغيت الخطة، ويبقى الوصول متاحًا حتى ${d}.` : "أُلغيت الخطة، ويبقى الوصول متاحًا حتى نهاية الفترة المدفوعة."),
    doneFree: "أُلغي الاشتراك، ولن يُحصَّل أي مبلغ آخر.",
    failed: "تعذّر إلغاء الخطة. حاول مرة أخرى.",
  },
  transfer: {
    title: "ألغِ الاشتراك أولًا",
    body: (b) => `لدى «\u2068${b}\u2069» اشتراك قد يُحصِّل مبالغ، فلا يمكن نقل ملكيتها الآن. ألغِه عند نهاية فترته، ثم عيّن المالك الجديد.`,
    action: "إلغاء عند نهاية الفترة",
    close: "إغلاق",
  },
  carries: {
    title: "أضف علامة أخرى أولًا",
    body: (b) => `تحمل «\u2068${b}\u2069» خطة حسابك وهي علامتك الوحيدة، فلا مكان تنتقل إليه الخطة. أضف علامة أخرى، ثم انقل ملكية هذه العلامة.`,
    action: "إضافة علامة",
    close: "إغلاق",
  },
  remove: {
    title: "ألغِ الاشتراك أولًا",
    body: (b) => `لدى «\u2068${b}\u2069» اشتراك قد يُحصِّل مبالغ، فلا يمكن حذفها الآن. ألغِه، ثم احذف العلامة.`,
    carriesBody: (b) => `تحمل «\u2068${b}\u2069» خطة حسابك وهي علامتك الوحيدة، فلا مكان تنتقل إليه الخطة. أضف علامة أخرى، ثم احذف هذه العلامة.`,
  },
  banner: {
    failed: (b, d) => `تعذّر الدفع الأخير لـ«${b}». حدّث وسيلة الدفع بحلول ${d} للاحتفاظ بالخطة.`,
    action: "فتح الفوترة",
  },
};

export const billingCopy = (isAr: boolean): Copy => (isAr ? ar : en);
export type BillingCopy = Copy;
