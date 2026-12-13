import type { AccountType, Lang } from "@/types";

/**
 * What each account type gets: the one place that decides it, so screens ask
 * here instead of testing `type === "company"` themselves.
 *
 * Studios and freelancers make brands for clients; a company runs its own
 * brand, so client tools (the board of client brands) don't apply to it.
 * These flags shape what the app shows. The server stays the authority on
 * what an account may do: nothing here grants access.
 */
export function accountCapabilities(type: AccountType) {
  const company = type === "company";
  return {
    /** The board of client brands by stage. */
    board: !company,
    /** Who the brand is for: the studio's client, or the company's own team and partners. */
    audience: company ? "team" : "client",
    /**
     * Discovery (questionnaires, call notes, the analysis) and the
     * brand-building templates: a builder's tools (plan limits v5.2). A
     * company keeps one questionnaire, Leadership alignment, reached from
     * its own sidebar item. Hidden, not shown locked; the server refuses
     * them too (apps/brands/builder.py).
     */
    discovery: !company,
    /** The "client" role, and the client's sign-off on the guideline. */
    clientRole: !company,
    /**
     * Tone check (with deep check, rewrite and translate), Ask the Brand and
     * the Leadership alignment questionnaire: a company's only (Notion plan
     * limits, owner's call 12 Dec 2026). Hidden for builders, and refused by
     * the server (apps/brands/builder.py).
     */
    companyAi: company,
    /** One collaborating studio per brand, an editor not counted as one (the server allows one). */
    studioRole: company,
  } as const;
}

/**
 * The voice per channel: a paid (or trial) Company brand's (Plan Limits v5.2,
 * section 4). Builders and Company Free don't see it; the server keeps their
 * stored channels as they are.
 */
export function hasVoicePerChannel(ws: { ownerAccountType?: AccountType; companyFree?: boolean }) {
  return ws.ownerAccountType === "company" && !ws.companyFree;
}

/** The questionnaire templates a company brand may start (the server filters too). */
export const COMPANY_TEMPLATES = ["leadership"] as const;

/** Account wording changes the audience, never the underlying server role. */
export function accountExperience(type: AccountType, lang: Lang) {
  const company = accountCapabilities(type).audience === "team";
  if (lang === "ar") return {
    reviewerLabel: company ? "مراجع خارجي" : "عميل",
    accessTitle: company ? "وصول الفريق والشركاء" : "وصول العميل",
    reviewTitle: company ? "مراجعة الفريق والشركاء" : "مراجعة العميل",
    sharedAudience: company ? "مشاركة مع الفريق والشركاء" : "مشاركة مع العملاء",
    discoveryIntro: company
      ? "ما قاله فريقك وشركاؤك: إجاباتهم على الاستبيان، وملاحظاتك من المكالمات. يقرأ التحليل كليهما."
      : "ما قاله العميل: إجاباته على الاستبيان، وملاحظاتك من المكالمات. يقرأ التحليل كليهما.",
    questionnaireEmpty: company
      ? "أنشئ استبيانًا، ثم انسخ رابطه وأرسله إلى فريقك أو شركائك. ستظهر إجاباتهم هنا."
      : "أنشئ استبيانًا، ثم انسخ رابطه وأرسله إلى عميلك. ستظهر إجاباته هنا.",
    linkReady: company ? "الرابط جاهز ونُسخ. أرسله إلى من تريد سؤاله." : "الرابط جاهز ونُسخ. أرسله إلى عميلك.",
    linkCopied: company ? "نُسخ الرابط. أرسله إلى من تريد سؤاله." : "نُسخ الرابط. أرسله إلى عميلك.",
    openAnswerPage: company ? "فتح صفحة الاستبيان" : "فتح صفحة العميل",
    brandLanguageHint: company
      ? "اللغة التي يفتح بها موقع الدليل، عند النشر القادم. لغة واجهتك أنت إعداد منفصل في الشريط الأعلى."
      : "اللغة التي يفتح بها موقع الدليل عند العميل، عند النشر القادم. لغة واجهتك أنت إعداد منفصل في الشريط الأعلى.",
    brandLanguageArabic: company ? "لغة الهوية: العربية. تظهر في الدليل عند النشر." : "لغة الهوية: العربية. تصل إلى العميل عند النشر.",
    brandLanguageEnglish: company ? "لغة الهوية: الإنجليزية. تظهر في الدليل عند النشر." : "لغة الهوية: الإنجليزية. تصل إلى العميل عند النشر.",
    guidelineLink: company ? "رابط الدليل" : "رابط العميل",
    formsSearch: company ? "ابحث بالاسم…" : "ابحث بالاسم أو العميل…",
    departmentPublished: company ? "يظهر هذا القسم في الدليل ضمن قسم «الأقسام»." : "يظهر هذا القسم للعميل ضمن قسم «الأقسام».",
    departmentInternal: company ? "داخلي فقط — لا يظهر في الدليل المنشور." : "داخلي فقط — لا يظهر للعميل.",
    formLanguageFirst: company ? "اللغة التي يراها المجيبون أولًا" : "اللغة التي يراها العميل أولًا",
    templateHint: company
      ? "قالب موقع الدليل الذي يراه فريقك وشركاؤك. لكل قالب نظام تصميمه الخاص، والألوان والشعار والخطوط تُقرأ من هذا المشروع في جميعها."
      : "قالب موقع الدليل الذي يراه العميل. لكل قالب نظام تصميمه الخاص، والألوان والشعار والخطوط تُقرأ من هذا المشروع في جميعها.",
    hiddenSectionHint: company ? "يبقى ظاهرًا لك هنا، ولا يراه من يفتح الدليل." : "يبقى ظاهرًا لك هنا، ولا يراه العميل.",
    linkOffNotice: company ? "سيرى من لديه الرابط أنه أوقف، وتبقى الإجابات المحفوظة." : "سيرى العميل أن الرابط أوقف، وتبقى الإجابات المحفوظة.",
    respondentSees: company ? "ما يراه المجيبون" : "ما يراه عميلك",
    settingsIntro: company ? "وصول الفريق والتصميم والفوترة لعلامة {name}." : "الوصول للعميل والتصميم والفوترة لعلامة {name}.",
    settingsIntroFull: company ? "وصول الفريق والنطاق الخاص والفوترة والتكاملات لعلامة {name}." : "الوصول للعميل والنطاق الخاص والفوترة والتكاملات لعلامة {name}.",
  };
  return {
    reviewerLabel: company ? "External reviewer" : "Client",
    accessTitle: company ? "Team & partner access" : "Client access",
    reviewTitle: company ? "Team & partner review" : "Client review",
    sharedAudience: company ? "shared with your team and partners" : "shared with clients",
    discoveryIntro: company
      ? "What your team and partners told you: their answers to the questionnaire, and your notes from calls. The analysis reads both."
      : "What the client told you: their answers to the questionnaire, and your notes from calls. The analysis reads both.",
    questionnaireEmpty: company
      ? "Write a questionnaire, then copy its link and send it to your team or partners. Their answers appear here."
      : "Write a questionnaire, then copy its link and send it to your client. Their answers appear here.",
    linkReady: company ? "Link ready and copied. Send it to the people you're asking." : "Link ready and copied. Send it to your client.",
    linkCopied: company ? "Link copied. Send it to the people you're asking." : "Link copied. Send it to your client.",
    openAnswerPage: company ? "Open the questionnaire page" : "Open the client's page",
    brandLanguageHint: company
      ? "Which language the guideline opens in, from the next publish. Your own interface language is a separate setting in the top bar."
      : "Which language the client's guideline opens in, from the next publish. Your own interface language is a separate setting in the top bar.",
    brandLanguageArabic: company ? "Brand language set to Arabic. It reaches the guideline when you publish." : "Brand language set to Arabic. Publish to show clients.",
    brandLanguageEnglish: company ? "Brand language set to English. It reaches the guideline when you publish." : "Brand language set to English. Publish to show clients.",
    guidelineLink: company ? "guideline link" : "client link",
    formsSearch: company ? "Search by name…" : "Search by name or client…",
    departmentPublished: company ? "This page appears in the guideline under the Departments section." : "This page appears to the client under the Departments section.",
    departmentInternal: company ? "Internal only — it never appears on the published guideline." : "Internal only — the client never sees it.",
    formLanguageFirst: company ? "Respondents see first" : "The client sees first",
    templateHint: company
      ? "The template your guideline site is built in, as your team and partners see it. Each one is its own design system; colours, logo and type come from this brand in all of them."
      : "The template the client's guideline site is built in. Each one is its own design system; colours, logo and type come from this brand in all of them.",
    hiddenSectionHint: company ? "Stays visible to you here; people opening the guideline never see it." : "Stays visible to you here; the client never sees it.",
    linkOffNotice: company ? "Anyone with the link sees that it was switched off. Answers so far are kept." : "Your client sees that it was switched off. Answers so far are kept.",
    respondentSees: company ? "What respondents see" : "What your client sees",
    settingsIntro: company ? "Team access, design and billing for {name}." : "Client access, design and billing for {name}.",
    settingsIntroFull: company ? "Team access, custom domain, billing and integrations for {name}." : "Client access, custom domain, billing and integrations for {name}.",
  };
}
