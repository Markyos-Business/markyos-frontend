/**
 * The AI Connector's words (brand Settings). One shape in both languages;
 * connector-copy.test.ts holds them to it.
 */
type ConnectorCopy = {
  title: string;
  hint: string;
  /** A Company brand has no Discovery: no answers or call notes to mention. */
  companyHint: string;
  paidOnly: string;
  name: string;
  namePlaceholder: string;
  create: string;
  newLink: string;
  cancel: string;
  created: string;
  copyNow: string;
  copy: string;
  noLinks: string;
  lastUsed: (when: string) => string;
  neverUsed: string;
  madeBy: (who: string, when: string) => string;
  actions: (label: string) => string;
  revoke: string;
  revokeTitle: (label: string) => string;
  revokeBody: string;
  revoked: string;
  limit: (max: number) => string;
  signInTitle: string;
  signInHint: string;
  address: string;
  copyAddress: string;
  appsTitle: string;
  noApps: string;
  appActions: (app: string) => string;
  disconnect: string;
  disconnectTitle: (app: string) => string;
  disconnectBody: string;
  disconnected: string;
  linksTitle: string;
  linksHint: string;
  /** (?) help beside each heading, and the link to the steps (ticket 15 Dec 2026). */
  help: { connector: string; signIn: string; links: string; label: (what: string) => string; steps: string };
  linksWarning: string;
};

const en: ConnectorCopy = {
  title: "AI Connector",
  hint: "Let your team's ChatGPT or Claude read this brand before writing, and propose changes for you to review.",
  companyHint: "Let your team's ChatGPT or Claude read this brand before writing, and propose changes for you to review.",
  paidOnly: "The AI Connector is on paid plans.",
  name: "Link name",
  namePlaceholder: "Marketing team's ChatGPT",
  create: "Create link",
  newLink: "New link",
  cancel: "Cancel",
  created: "Link created.",
  copyNow: "Copy this link now: it won't be shown again. Anyone who has it can read this brand, so share it only with your team.",
  copy: "Copy link",
  noLinks: "No links yet.",
  lastUsed: (when) => `Last read ${when}`,
  neverUsed: "Not used yet",
  madeBy: (who, when) => `${who}, ${when}`,
  actions: (label) => `${label} actions`,
  revoke: "Revoke",
  revokeTitle: (label) => `Revoke “${label}”?`,
  revokeBody: "The AI tool using this link stops reading the brand at once. This can't be undone; you can create a new link.",
  revoked: "Link revoked.",
  limit: (max) => `Up to ${max} links a brand. Revoke one to create another.`,
  signInTitle: "Connect by signing in",
  signInHint: "Each person adds this address in their own AI app and signs in to Markyos.",
  address: "Connector address",
  copyAddress: "Copy address",
  appsTitle: "Connected apps",
  noApps: "No apps connected yet.",
  appActions: (app) => `${app} actions`,
  disconnect: "Disconnect",
  disconnectTitle: (app) => `Disconnect ${app}?`,
  disconnectBody: "It stops reading the brand at once. You can connect it again by signing in from the app.",
  disconnected: "App disconnected.",
  linksTitle: "Secret links",
  linksHint: "For a tool that can't sign in: a private link that works on its own.",
  linksWarning: "Anyone with a link can use it without signing in. Keep links private, and revoke one if it leaks.",
  help: {
    connector: "ChatGPT or Claude reads this brand's strategy, voice and key terms, colours, type and logo before writing for it. It can also propose changes, which wait in Drafts until an owner or editor accepts them. It never sees drafts, discovery answers or call notes. Reading the brand uses no AI limit; reading a strategy document uses one Nabeeh message.",
    signIn: "Use this in most cases. Each person adds the address in their own ChatGPT or Claude and signs in to Markyos, so access follows their role: a viewer's app only reads, and it stops when they leave the team. Connected apps are listed here, where you can disconnect one.",
    links: "For a tool that can't sign in, or one shared tool for the team. Only the owner makes links. A link reads the brand and can propose changes without anyone signing in, so treat it like a password and revoke it if it leaks.",
    label: (what) => `What is ${what}?`,
    steps: "See the setup steps",
  },
};

const ar: ConnectorCopy = {
  title: "موصّل الذكاء الاصطناعي",
  hint: "دع ChatGPT أو Claude لدى فريقك يقرأ هذه العلامة قبل أن يكتب، ويقترح تغييرات تراجعها أنت.",
  companyHint: "دع ChatGPT أو Claude لدى فريقك يقرأ هذه العلامة قبل أن يكتب، ويقترح تغييرات تراجعها أنت.",
  paidOnly: "موصّل الذكاء الاصطناعي في الخطط المدفوعة.",
  name: "اسم الرابط",
  namePlaceholder: "ChatGPT فريق التسويق",
  create: "أنشئ رابطاً",
  newLink: "رابط جديد",
  cancel: "إلغاء",
  created: "أُنشئ الرابط.",
  copyNow: "انسخ هذا الرابط الآن، فلن يظهر مرة أخرى. من يملكه يستطيع قراءة العلامة، فشاركه مع فريقك فقط.",
  copy: "انسخ الرابط",
  noLinks: "لا روابط بعد.",
  lastUsed: (when) => `آخر قراءة ${when}`,
  neverUsed: "لم يُستخدم بعد",
  madeBy: (who, when) => `${who}، ${when}`,
  actions: (label) => `إجراءات ${label}`,
  revoke: "ألغِ الرابط",
  revokeTitle: (label) => `إلغاء «${label}»؟`,
  revokeBody: "تتوقف الأداة التي تستخدم هذا الرابط عن قراءة العلامة فوراً. لا يمكن التراجع، ويمكنك إنشاء رابط جديد.",
  revoked: "أُلغي الرابط.",
  limit: (max) => `حتى ${max} روابط لكل علامة. ألغِ رابطاً لتنشئ غيره.`,
  signInTitle: "اربط بتسجيل الدخول",
  signInHint: "يضيف كل شخص هذا العنوان في تطبيقه ويسجّل الدخول إلى ماركيوس.",
  address: "عنوان الموصّل",
  copyAddress: "انسخ العنوان",
  appsTitle: "التطبيقات المتصلة",
  noApps: "لا تطبيقات متصلة بعد.",
  appActions: (app) => `إجراءات ${app}`,
  disconnect: "افصل",
  disconnectTitle: (app) => `فصل ${app}؟`,
  disconnectBody: "يتوقف عن قراءة العلامة فوراً. ويمكنك ربطه من جديد بتسجيل الدخول من التطبيق.",
  disconnected: "فُصل التطبيق.",
  linksTitle: "روابط سرّية",
  linksHint: "لأداة لا تدعم تسجيل الدخول: رابط خاص يعمل وحده.",
  linksWarning: "أي شخص يملك الرابط يستطيع استخدامه دون تسجيل دخول. احفظ الروابط سرّاً، وألغِ أي رابط إن تسرّب.",
  help: {
    connector: "يقرأ ChatGPT أو Claude استراتيجية هذه العلامة وصوتها ومصطلحاتها وألوانها وخطوطها وشعارها قبل أن يكتب لها. ويستطيع أيضًا اقتراح تغييرات تنتظر في المسودات حتى يقبلها مالك أو محرر. ولا يرى المسودات ولا إجابات الاستبيان ولا ملاحظات المكالمات. قراءة العلامة لا تُحسب من أي حدّ، وقراءة مستند استراتيجية تستخدم رسالة واحدة من نبيه.",
    signIn: "استخدمه في أغلب الحالات. يضيف كل شخص العنوان في ChatGPT أو Claude الخاص به ويسجّل الدخول إلى ماركيوس، فتتبع الصلاحية دوره: تطبيق المشاهد يقرأ فقط، ويتوقف حين يغادر الفريق. تظهر التطبيقات المتصلة هنا ويمكنك فصل أيّ منها.",
    links: "لأداة لا تدعم تسجيل الدخول، أو أداة واحدة يتشاركها الفريق. المالك وحده يصنع الروابط. الرابط يقرأ العلامة ويقترح تغييرات دون تسجيل دخول، فعامله ككلمة مرور وألغِه إن تسرّب.",
    label: (what) => `ما هو ${what}؟`,
    steps: "اطّلع على خطوات الربط",
  },
};

export const connectorCopy = (isAr: boolean) => (isAr ? ar : en);
