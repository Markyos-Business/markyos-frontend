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
  created: string;
  copyNow: string;
  copy: string;
  howTitle: string;
  howClaude: string;
  howChatgpt: string;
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
};

const en: ConnectorCopy = {
  title: "AI Connector",
  hint: "Let your team's own ChatGPT or Claude read this brand before they write: its strategy, voice and key terms, colours, type and logo. They never see drafts, discovery answers or call notes. They can also send a strategy document, or propose new text for a Strategy field: it arrives in Drafts, showing what is there now, for an owner or editor to accept. Reading a document uses one Nabeeh message; reading the brand and proposing a field change use no AI limit. Editors and viewers can connect by signing in; a viewer's connection only reads.",
  companyHint: "Let your team's own ChatGPT or Claude read this brand before they write: its strategy, voice and key terms, colours, type and logo. They never see drafts or questionnaire answers. They can also send a strategy document, or propose new text for a Strategy field: it arrives in Drafts, showing what is there now, for an owner or editor to accept. Reading a document uses one Nabeeh message; reading the brand and proposing a field change use no AI limit. Editors and viewers can connect by signing in; a viewer's connection only reads.",
  paidOnly: "The AI Connector is on paid plans.",
  name: "Link name",
  namePlaceholder: "Marketing team's ChatGPT",
  create: "Create link",
  created: "Link created.",
  copyNow: "Copy this link now: it won't be shown again. Anyone who has it can read this brand, so share it only with your team.",
  copy: "Copy link",
  howTitle: "Add it to your AI tool",
  howClaude: "Claude: Settings, then Connectors, then Add custom connector. Paste the link and save.",
  howChatgpt: "ChatGPT: Settings, then Apps and connectors, then Create. Paste the link as the server address, with no sign-in.",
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
  signInHint: "In Claude or ChatGPT, add a custom connector with this address. It will ask you to sign in to Markyos and choose this brand.",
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
};

const ar: ConnectorCopy = {
  title: "موصّل الذكاء الاصطناعي",
  hint: "دع ChatGPT أو Claude لدى فريقك يقرأ هذه العلامة قبل أن يكتب: استراتيجيتها، وصوتها ومصطلحاتها، وألوانها وخطوطها وشعارها. لا يرى المسودات ولا إجابات الاستبيان ولا ملاحظات المكالمات. ويمكنه أيضًا إرسال مستند استراتيجية أو اقتراح نص جديد لحقل في الاستراتيجية: يصل إلى المسودات مع النص الحالي ليقبله مالك أو محرر. قراءة المستند تستخدم رسالة واحدة من نبيه، وقراءة العلامة واقتراح تغيير حقل لا يُحسبان من أي حدّ. ويستطيع المحررون والمشاهدون الربط بتسجيل الدخول، واتصال المشاهد يقرأ فقط.",
  companyHint: "دع ChatGPT أو Claude لدى فريقك يقرأ هذه العلامة قبل أن يكتب: استراتيجيتها، وصوتها ومصطلحاتها، وألوانها وخطوطها وشعارها. لا يرى المسودات ولا إجابات الاستبيان. ويمكنه أيضًا إرسال مستند استراتيجية أو اقتراح نص جديد لحقل في الاستراتيجية: يصل إلى المسودات مع النص الحالي ليقبله مالك أو محرر. قراءة المستند تستخدم رسالة واحدة من نبيه، وقراءة العلامة واقتراح تغيير حقل لا يُحسبان من أي حدّ. ويستطيع المحررون والمشاهدون الربط بتسجيل الدخول، واتصال المشاهد يقرأ فقط.",
  paidOnly: "موصّل الذكاء الاصطناعي في الخطط المدفوعة.",
  name: "اسم الرابط",
  namePlaceholder: "ChatGPT فريق التسويق",
  create: "أنشئ رابطاً",
  created: "أُنشئ الرابط.",
  copyNow: "انسخ هذا الرابط الآن، فلن يظهر مرة أخرى. من يملكه يستطيع قراءة العلامة، فشاركه مع فريقك فقط.",
  copy: "انسخ الرابط",
  howTitle: "أضفه إلى أداتك",
  howClaude: "في Claude: الإعدادات، ثم الموصّلات، ثم إضافة موصّل مخصّص. الصق الرابط واحفظ.",
  howChatgpt: "في ChatGPT: الإعدادات، ثم التطبيقات والموصّلات، ثم إنشاء. الصق الرابط عنواناً للخادم، دون تسجيل دخول.",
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
  signInHint: "في Claude أو ChatGPT، أضف موصّلاً مخصّصاً بهذا العنوان. سيطلب منك تسجيل الدخول إلى ماركيوس واختيار هذه العلامة.",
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
};

export const connectorCopy = (isAr: boolean) => (isAr ? ar : en);
