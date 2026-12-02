/**
 * The AI Connector's words (brand Settings). One shape in both languages;
 * connector-copy.test.ts holds them to it.
 */
type ConnectorCopy = {
  title: string;
  hint: string;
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
};

const en: ConnectorCopy = {
  title: "AI Connector",
  hint: "Let your team's own ChatGPT or Claude read this brand before they write: its strategy, voice and key terms, colours, type and logo. They can only read, and never see drafts, discovery answers or call notes. Reading doesn't use any AI limit.",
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
};

const ar: ConnectorCopy = {
  title: "موصّل الذكاء الاصطناعي",
  hint: "دع ChatGPT أو Claude لدى فريقك يقرأ هذه العلامة قبل أن يكتب: استراتيجيتها، وصوتها ومصطلحاتها، وألوانها وخطوطها وشعارها. يقرأ فقط، ولا يرى المسودات ولا إجابات الاستبيان ولا ملاحظات المكالمات. والقراءة لا تُحسب من أي حدّ.",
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
};

export const connectorCopy = (isAr: boolean) => (isAr ? ar : en);
