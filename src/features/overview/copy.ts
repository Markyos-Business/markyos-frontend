import type { PathStepKey } from "@/types";
import type { ActivityType, AttentionType, MainActionKey, OverviewRole } from "./types";

/*
 * Overview words (redesign, 22 Nov 2026), as keys in both languages:
 * screen.element.state. The Arabic is a draft to align with «دليل نصوص
 * الواجهة» when it lands (docs/development/UX_INITIATIVE_REPORT.md, Phase 6).
 * Company copy never says «عميل», «استوديو» or «وكالة»: a company runs its
 * own brand, with its team and partners.
 */

type Copy = {
  page: { title: string; project: string; brandHome: string };
  demo: { title: string; body: string };
  stage: Record<PathStepKey | "complete", string>;
  steps: Record<PathStepKey, string>;
  stepState: { done: string; in_progress: string; skipped: string; not_started: string };
  path: { label: string; current: string; skip: (step: string) => string; unskip: (step: string) => string; open: string; stageOf: (n: number, total: number) => string };
  action: Record<MainActionKey, string>;
  /** What the stage card says over the main action: the job, and why it's next. */
  next: Record<MainActionKey, { title: string; body: string }>;
  handoff: { title: string; body: string; confirm: string; done: string };
  header: { share: string; settings: string; actions: string; invite: string; openHub: string; published: string; notPublished: string; noTagline: string };
  share: { guideLink: string; copyGuideLink: string; copied: string; notLive: string; access: string };
  attention: {
    title: string;
    empty: string;
    item: Record<AttentionType, (v: { count: number; title: string; by: string }) => string>;
  };
  soFar: {
    title: string;
    glanceTitle: string;
    positioning: string;
    voice: string;
    audience: string;
    colors: string;
    logos: string;
    typefaces: string;
    personas: (n: number) => string;
    empty: { positioning: string; voice: string; audience: string; colors: string; logos: string; typefaces: string };
    goTo: { strategy: string; identity: string };
    /** The link beside the title, to the pages it is written on. */
    edit: string;
    copyHex: (hex: string) => string;
    copiedHex: (hex: string) => string;
    latin: string;
    arabic: string;
  };
  voice: { title: string; checks: string; average: string; common: string; score: (n: number) => string; noNote: string };
  keyTerms: { title: string; say: string; arabic: string; avoid: string };
  quick: {
    title: string;
    check: { label: string; description: string };
    logo: { label: string; description: string };
    share: { label: string; description: string };
  };
  /** A brand with nothing yet: where each part starts. */
  start: { title: string } & Record<"library" | "guide" | "voice" | "answers", { label: string; line: string; action: string }>;
  side: {
    contact: string;
    contactFromForm: string;
    team: string;
    manage: string;
    clientLink: string;
    newForm: string;
    people: string;
    links: string;
    linkActions: (label: string) => string;
    copyLink: string;
    linkCopied: string;
    linkScope: { strategy: string; department: string };
    activity: string;
    role: Record<OverviewRole, string>;
  };
  activity: Record<ActivityType, (v: { title: string; by: string }) => string>;
  error: { block: string; retry: string; page: string };
};

const en: Copy = {
  page: { title: "Overview", project: "Project overview", brandHome: "Brand home" },
  demo: { title: "Demo brand", body: "Sample content to explore Markyos. Changes here don't affect your own brands." },
  stage: {
    discover: "Discover", analyse: "Analyse", strategy: "Strategy", direction: "Direction",
    identity: "Identity", kit: "Brand kit", guide: "Guide", handoff: "Handoff", complete: "Handed off",
  },
  steps: {
    discover: "Discover", analyse: "Analyse", strategy: "Strategy", direction: "Direction",
    identity: "Identity", kit: "Brand kit", guide: "Guide", handoff: "Handoff",
  },
  stepState: { done: "Done", in_progress: "In progress", skipped: "Skipped", not_started: "Not started" },
  path: {
    stageOf: (n, total) => `Stage ${String(n).padStart(2, "0")} / ${String(total).padStart(2, "0")}`,
    label: "Project path",
    current: "Current step",
    skip: (step) => `Skip ${step}`,
    unskip: (step) => `Bring back ${step}`,
    open: "Open",
  },
  action: {
    send_form: "Send discovery form",
    read_answers: "Read the answers",
    review_drafts: "Review drafts",
    run_analysis: "Analyse the answers",
    write_strategy: "Write the strategy",
    build_guide: "Build the guide",
    hand_off: "Hand off",
    open_guide: "Open the guide",
  },
  next: {
    send_form: { title: "Send the discovery questionnaire", body: "Your client's answers are what the analysis and the strategy are built on." },
    read_answers: { title: "Read the client's answers", body: "The questionnaire is back. Read it through before you analyse it." },
    run_analysis: { title: "Analyse the answers", body: "Turn the answers and call notes into findings you can build the strategy on." },
    review_drafts: { title: "Review the waiting drafts", body: "Accept what fits the brand and edit the rest. Accepted drafts go straight into the brand." },
    write_strategy: { title: "Write the brand strategy", body: "Settle the positioning and the voice, then move on to the visual direction." },
    build_guide: { title: "Build the brand's guide", body: "The identity is in place. Arrange it into the guide your client will open." },
    hand_off: { title: "Hand the brand over", body: "The guide is published. Mark the project as handed off when your client is ready." },
    open_guide: { title: "The brand is handed off", body: "The guide and its links keep working. Open it any time." },
  },
  handoff: {
    title: "Hand off this project?",
    body: "The project is marked as handed off today. The guideline and its links keep working.",
    confirm: "Hand off",
    done: "Project handed off.",
  },
  header: {
    share: "Share with client",
    settings: "Project settings",
    actions: "Brand actions",
    invite: "Invite people",
    openHub: "Open the hub",
    published: "Published",
    notPublished: "Draft",
    noTagline: "",
  },
  share: {
    guideLink: "Guideline link",
    copyGuideLink: "Copy the guideline link",
    copied: "Link copied.",
    notLive: "The guideline isn't live yet. Publish it to share its link.",
    access: "Client access settings",
  },
  attention: {
    title: "Needs your attention",
    empty: "Nothing is waiting on you.",
    item: {
      form_answered: ({ title }) => `“${title}” was answered`,
      drafts_waiting: ({ count }) => (count === 1 ? "1 draft waiting for review" : `${count} drafts waiting for review`),
      signoff_pending: ({ count }) => (count === 1 ? "1 sign-off note to resolve" : `${count} sign-off notes to resolve`),
      approval_waiting: ({ title, by }) => (by ? `${by} proposed: ${title}` : `Proposal: ${title}`),
      link_expiring: () => "An analysis share link expires soon",
    },
  },
  soFar: {
    title: "The brand so far",
    glanceTitle: "Brand at a glance",
    positioning: "Positioning",
    voice: "Voice",
    audience: "Audience",
    colors: "Colours",
    logos: "Logos",
    typefaces: "Typefaces",
    personas: (n) => (n === 1 ? "1 persona" : `${n} personas`),
    empty: {
      positioning: "Shows here once the positioning is written in Strategy.",
      voice: "Shows here once voice traits are added in Strategy.",
      audience: "Shows here once the audience is described in Strategy.",
      colors: "Shows here once brand colours are added in Visual identity.",
      logos: "Shows here once a logo is added in Visual identity.",
      typefaces: "Shows here once typefaces are chosen in Visual identity.",
    },
    goTo: { strategy: "Go to Strategy", identity: "Go to Visual identity" },
    edit: "Edit in Strategy",
    copyHex: (hex) => `Copy ${hex}`,
    copiedHex: (hex) => `${hex} copied.`,
    latin: "Latin",
    arabic: "Arabic",
  },
  voice: {
    title: "Voice this month",
    checks: "Checks run",
    average: "Average score",
    common: "Most common note",
    score: (n) => `${n} / 100`,
    noNote: "Nothing flagged",
  },
  keyTerms: { title: "Key terms", say: "Say", arabic: "Arabic", avoid: "Not" },
  quick: {
    title: "Quick actions",
    check: { label: "Check content", description: "Check copy against the brand's voice" },
    logo: { label: "Download the logo", description: "Logo files in every version" },
    share: { label: "Share with a partner", description: "Access to the guideline for partners" },
  },
  start: {
    title: "Start with any of these",
    library: { label: "Library", line: "Add a file your team needs", action: "Upload a file" },
    guide: { label: "Guide", line: "Start with a logo, a colour or a font", action: "Add the identity" },
    voice: { label: "Voice", line: "Set how the brand writes", action: "Set the voice" },
    answers: { label: "Answers", line: "They show up here once your client replies", action: "Open the questionnaires" },
  },
  side: {
    contact: "Client contact",
    contactFromForm: "From the discovery form",
    team: "Brand team",
    manage: "Manage",
    clientLink: "Client link",
    newForm: "Send a new questionnaire",
    people: "People",
    links: "Shared links",
    linkActions: (label) => `${label} actions`,
    copyLink: "Copy link",
    linkCopied: "Link copied.",
    linkScope: { strategy: "Strategy", department: "Department" },
    activity: "Recent activity",
    role: { owner: "Owner", editor: "Editor", studio: "Studio", viewer: "Viewer", client: "Client" },
  },
  activity: {
    form_sent: ({ title, by }) => (by ? `Discovery form “${title}” sent to ${by}` : `Discovery form “${title}” sent`),
    form_answered: ({ title }) => `Discovery form “${title}” answered`,
    analysis_ready: () => "Brief analysis ready",
    draft_proposed: () => "Draft proposed",
    draft_accepted: () => "Draft accepted",
    draft_rejected: () => "Draft rejected",
    signoff_note: ({ by }) => (by ? `${by} left a sign-off note` : "Sign-off note left"),
    signoff_resolved: () => "Sign-off note resolved",
    approval_proposed: ({ title, by }) => (by ? `${by} proposed: ${title}` : `Proposed: ${title}`),
    approval_approved: ({ title }) => `Approved: ${title}`,
    approval_rejected: ({ title }) => `Declined: ${title}`,
    call_note: ({ title }) => `Call note: ${title}`,
    link_created: ({ title }) => (title ? `Share link created: ${title}` : "Share link created"),
    link_revoked: ({ title }) => (title ? `Share link revoked: ${title}` : "Share link revoked"),
    version_saved: ({ title }) => (title ? `Version saved: ${title}` : "Version saved"),
    published: () => "Guideline published",
    direction_chosen: () => "Direction chosen",
    handed_off: () => "Project handed off",
  },
  error: { block: "This part couldn't load.", retry: "Try again", page: "The overview couldn't load." },
};

const ar: Copy = {
  page: { title: "نظرة عامة", project: "نظرة على المشروع", brandHome: "الصفحة الرئيسية للعلامة" },
  demo: { title: "علامة تجريبية", body: "محتوى تجريبي لاستكشاف ماركيوس. التغييرات هنا لا تمس علاماتك." },
  stage: {
    discover: "الاكتشاف", analyse: "التحليل", strategy: "الاستراتيجية", direction: "الاتجاه",
    identity: "الهوية", kit: "ملفات العلامة", guide: "الدليل", handoff: "التسليم", complete: "تم التسليم",
  },
  steps: {
    discover: "اكتشاف", analyse: "تحليل", strategy: "استراتيجية", direction: "توجه",
    identity: "هوية", kit: "حزمة", guide: "الدليل", handoff: "التسليم",
  },
  stepState: { done: "مكتملة", in_progress: "قيد العمل", skipped: "تم تخطيها", not_started: "لم تبدأ" },
  path: {
    stageOf: (n, total) => `المرحلة ${String(n).padStart(2, "0")} / ${String(total).padStart(2, "0")}`,
    label: "مسار المشروع",
    current: "الخطوة الحالية",
    skip: (step) => `تخطي خطوة ${step}`,
    unskip: (step) => `إعادة خطوة ${step}`,
    open: "فتح",
  },
  action: {
    send_form: "إرسال استبيان الاكتشاف",
    read_answers: "قراءة الإجابات",
    review_drafts: "مراجعة المسودات",
    run_analysis: "تحليل الإجابات",
    write_strategy: "كتابة الاستراتيجية",
    build_guide: "بناء الدليل",
    hand_off: "التسليم",
    open_guide: "فتح الدليل",
  },
  next: {
    send_form: { title: "أرسل استبيان الاكتشاف", body: "على إجابات العميل يُبنى التحليل ثم الاستراتيجية." },
    read_answers: { title: "راجع إجابات العميل", body: "وصلت إجابات الاستبيان. اقرأها قبل تحليلها." },
    run_analysis: { title: "حلّل الإجابات", body: "حوّل الإجابات وملاحظات المكالمات إلى نتائج تبني عليها الاستراتيجية." },
    review_drafts: { title: "راجع المسودات المنتظرة", body: "اقبل ما يناسب العلامة وعدّل الباقي. ما تقبله يُضاف إلى العلامة مباشرة." },
    write_strategy: { title: "اكتب استراتيجية العلامة", body: "ثبّت التموضع ونبرة الصوت، ثم انتقل إلى التوجه البصري." },
    build_guide: { title: "ابنِ دليل العلامة", body: "الهوية جاهزة. رتّبها في الدليل الذي سيفتحه العميل." },
    hand_off: { title: "سلّم العلامة", body: "الدليل منشور. سجّل المشروع كمُسلَّم حين يكون العميل جاهزًا." },
    open_guide: { title: "سُلّمت العلامة", body: "يبقى الدليل وروابطه تعمل. افتحه متى شئت." },
  },
  handoff: {
    title: "تسليم هذا المشروع؟",
    body: "يُسجَّل المشروع كمُسلَّم اليوم. يبقى الدليل وروابطه تعمل كما هي.",
    confirm: "التسليم",
    done: "تم تسليم المشروع.",
  },
  header: {
    share: "مشاركة مع العميل",
    settings: "إعدادات المشروع",
    actions: "إجراءات العلامة",
    invite: "دعوة أشخاص",
    openHub: "فتح الدليل",
    published: "منشور",
    notPublished: "مسودة",
    noTagline: "",
  },
  share: {
    guideLink: "رابط الدليل",
    copyGuideLink: "نسخ رابط الدليل",
    copied: "تم نسخ الرابط.",
    notLive: "الدليل غير منشور بعد. انشره لتتمكن من مشاركة رابطه.",
    access: "إعدادات وصول العميل",
  },
  attention: {
    title: "بانتظارك",
    empty: "لا شيء بانتظارك",
    item: {
      form_answered: ({ title }) => `تمت الإجابة على «\u2068${title}\u2069»`,
      drafts_waiting: ({ count }) =>
        count === 1 ? "مسودة واحدة بانتظار المراجعة" : count === 2 ? "مسودتان بانتظار المراجعة" : count <= 10 ? `${count} مسودات بانتظار المراجعة` : `${count} مسودة بانتظار المراجعة`,
      signoff_pending: ({ count }) =>
        count === 1 ? "ملاحظة اعتماد واحدة تنتظر الحل" : count === 2 ? "ملاحظتا اعتماد تنتظران الحل" : count <= 10 ? `${count} ملاحظات اعتماد تنتظر الحل` : `${count} ملاحظة اعتماد تنتظر الحل`,
      approval_waiting: ({ title, by }) => (by ? `اقترح \u2068${by}\u2069: \u2068${title}\u2069` : `اقتراح: \u2068${title}\u2069`),
      link_expiring: () => "رابط مشاركة لتحليل ينتهي قريبًا",
    },
  },
  soFar: {
    title: "ملامح العلامة حتى الآن",
    glanceTitle: "العلامة بلمحة",
    positioning: "التموضع",
    voice: "نبرة الصوت",
    audience: "الجمهور المستهدف",
    colors: "الألوان",
    logos: "الشعارات",
    typefaces: "الخطوط",
    personas: (n) => (n === 1 ? "شخصية واحدة" : n === 2 ? "شخصيتان" : n <= 10 ? `${n} شخصيات` : `${n} شخصية`),
    empty: {
      positioning: "يظهر هنا بعد كتابة التموضع في الاستراتيجية.",
      voice: "تظهر هنا بعد إضافة سمات النبرة في الاستراتيجية.",
      audience: "يظهر هنا بعد وصف الجمهور في الاستراتيجية.",
      colors: "تظهر هنا بعد إضافة ألوان الهوية.",
      logos: "تظهر هنا بعد إضافة شعار في الهوية البصرية.",
      typefaces: "تظهر هنا بعد اختيار الخطوط في الهوية البصرية.",
    },
    goTo: { strategy: "الذهاب إلى الاستراتيجية", identity: "الذهاب إلى الهوية البصرية" },
    edit: "تحرير في الاستراتيجية",
    copyHex: (hex) => `نسخ ${hex}`,
    copiedHex: (hex) => `تم نسخ ${hex}.`,
    latin: "اللاتيني",
    arabic: "العربي",
  },
  voice: {
    title: "النبرة هذا الشهر",
    checks: "الفحوص المحفوظة",
    average: "متوسط الدرجة",
    common: "الملاحظة الأكثر تكرارًا",
    score: (n) => `${n} / 100`,
    noNote: "لا ملاحظات",
  },
  keyTerms: { title: "المصطلحات الأساسية", say: "قل", arabic: "بالعربية", avoid: "لا تقل" },
  quick: {
    title: "إجراءات سريعة",
    check: { label: "فحص المحتوى", description: "طابق النص مع نبرة العلامة" },
    logo: { label: "تنزيل الشعار", description: "ملفات الشعار بكل نسخها" },
    share: { label: "المشاركة مع شريك", description: "وصول الشركاء إلى الدليل" },
  },
  start: {
    title: "ابدأ بأيٍّ من هذه",
    library: { label: "المكتبة", line: "أضف ملفًا يحتاجه فريقك", action: "رفع ملف" },
    guide: { label: "الدليل", line: "ابدأ بشعار أو لون أو خط", action: "إضافة الهوية" },
    voice: { label: "النبرة", line: "حدّد كيف تكتب العلامة", action: "إعداد النبرة" },
    answers: { label: "الإجابات", line: "ستظهر الإجابات هنا بعد أن يرد العميل", action: "فتح الاستبيانات" },
  },
  side: {
    contact: "جهة التواصل لدى العميل",
    contactFromForm: "من استبيان الاكتشاف",
    team: "فريق العلامة",
    manage: "إدارة",
    clientLink: "رابط العميل",
    newForm: "إرسال استبيان جديد",
    people: "الأشخاص",
    links: "الروابط المشتركة",
    linkActions: (label) => `إجراءات \u2068${label}\u2069`,
    copyLink: "نسخ الرابط",
    linkCopied: "تم نسخ الرابط.",
    linkScope: { strategy: "الاستراتيجية", department: "قسم" },
    activity: "آخر النشاط",
    role: { owner: "مالك", editor: "محرر", studio: "استوديو", viewer: "مشاهد", client: "عميل" },
  },
  activity: {
    form_sent: ({ title, by }) => (by ? `أُرسل استبيان «\u2068${title}\u2069» إلى \u2068${by}\u2069` : `أُرسل استبيان «\u2068${title}\u2069»`),
    form_answered: ({ title }) => `تمت الإجابة على استبيان «\u2068${title}\u2069»`,
    analysis_ready: () => "التحليل جاهز",
    draft_proposed: () => "اقتُرحت مسودة",
    draft_accepted: () => "قُبلت مسودة",
    draft_rejected: () => "رُفضت مسودة",
    signoff_note: ({ by }) => (by ? `ترك \u2068${by}\u2069 ملاحظة اعتماد` : "أُضيفت ملاحظة اعتماد"),
    signoff_resolved: () => "حُلّت ملاحظة اعتماد",
    approval_proposed: ({ title, by }) => (by ? `اقترح \u2068${by}\u2069: \u2068${title}\u2069` : `اقتراح: \u2068${title}\u2069`),
    approval_approved: ({ title }) => `اعتُمد: \u2068${title}\u2069`,
    approval_rejected: ({ title }) => `رُفض: \u2068${title}\u2069`,
    call_note: ({ title }) => `ملاحظة مكالمة: \u2068${title}\u2069`,
    link_created: ({ title }) => (title ? `أُنشئ رابط مشاركة: \u2068${title}\u2069` : "أُنشئ رابط مشاركة"),
    link_revoked: ({ title }) => (title ? `أُلغي رابط مشاركة: \u2068${title}\u2069` : "أُلغي رابط مشاركة"),
    version_saved: ({ title }) => (title ? `حُفظت نسخة: \u2068${title}\u2069` : "حُفظت نسخة"),
    published: () => "نُشر الدليل",
    direction_chosen: () => "اختير الاتجاه",
    handed_off: () => "تم تسليم المشروع",
  },
  error: { block: "تعذّر تحميل هذا الجزء.", retry: "إعادة المحاولة", page: "تعذّر تحميل النظرة العامة." },
};

/** The company's own words: its team and partners, never a client or a studio. */
const companyEn: Partial<Copy["side"]> & { share: Copy["share"]; next: Pick<Copy["next"], "send_form" | "read_answers" | "build_guide" | "hand_off">; attentionSignoff: Copy["attention"]["item"]["signoff_pending"] } = {
  contact: "Contact",
  clientLink: "Share link",
  next: {
    send_form: { title: "Send the discovery questionnaire", body: "The answers feed the analysis, then the strategy." },
    read_answers: { title: "Read the answers", body: "Answers have arrived. Read them before running the analysis." },
    build_guide: { title: "Build the brand's guide", body: "The identity is ready. Arrange it into the guide your team will open." },
    hand_off: { title: "Finish the brand", body: "The guide is published. Mark the project as handed off when everything is ready." },
  },
  role: { owner: "Owner", editor: "Editor", studio: "Studio", viewer: "Viewer", client: "External reviewer" },
  share: { ...en.share, access: "Team and partner access" },
  attentionSignoff: ({ count }) => (count === 1 ? "1 review note to resolve" : `${count} review notes to resolve`),
};
const companyAr: typeof companyEn = {
  contact: "جهة التواصل",
  clientLink: "رابط المشاركة",
  next: {
    send_form: { title: "أرسل استبيان الاكتشاف", body: "على الإجابات يُبنى التحليل ثم الاستراتيجية." },
    read_answers: { title: "راجع الإجابات", body: "وصلت إجابات الاستبيان. اقرأها قبل تحليلها." },
    build_guide: { title: "ابنِ دليل العلامة", body: "الهوية جاهزة. رتّبها في الدليل الذي سيفتحه فريقك." },
    hand_off: { title: "أكمل العلامة", body: "الدليل منشور. سجّل المشروع كمُسلَّم حين يكتمل كل شيء." },
  },
  role: { owner: "المالك", editor: "محرر", studio: "استوديو", viewer: "مشاهد", client: "مراجع خارجي" },
  share: { ...ar.share, notLive: "الدليل غير منشور بعد. انشره لتتمكن من مشاركة رابطه.", access: "وصول الفريق والشركاء" },
  attentionSignoff: ({ count }) =>
    count === 1 ? "ملاحظة مراجعة واحدة تنتظر الحل" : count === 2 ? "ملاحظتا مراجعة تنتظران الحل" : count <= 10 ? `${count} ملاحظات مراجعة تنتظر الحل` : `${count} ملاحظة مراجعة تنتظر الحل`,
};

/** The Overview's words for the reader's language and the brand's owner type. */
export function overviewCopy(isAr: boolean, company = false): Copy {
  const base = isAr ? ar : en;
  if (!company) return base;
  const c = isAr ? companyAr : companyEn;
  return {
    ...base,
    share: c.share,
    // A company has no client questionnaires (StartCards leaves that card out).
    start: { ...base.start, answers: { label: "", line: "", action: "" } },
    side: { ...base.side, contact: c.contact!, clientLink: c.clientLink!, role: c.role! },
    next: { ...base.next, ...c.next },
    attention: { ...base.attention, item: { ...base.attention.item, signoff_pending: c.attentionSignoff } },
  };
}

export type OverviewCopy = Copy;
