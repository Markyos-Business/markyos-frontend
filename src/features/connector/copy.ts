/**
 * "Connect an AI tool": the consent screen an AI app (ChatGPT, Claude…)
 * sends a brand owner to. One shape in both languages; copy.test.ts holds
 * them to it.
 */
type ConnectCopy = {
  title: (app: string) => string;
  subtitle: (app: string, host: string) => string;
  canRead: string;
  reads: string[];
  never: string;
  brand: string;
  brandHint: string;
  paidOnly: (names: string) => string;
  noBrands: string;
  allow: string;
  deny: string;
  expired: string;
  loading: string;
  leaving: string;
  unverified: (host: string) => string;
};

const en: ConnectCopy = {
  title: (app) => `Connect ${app} to Markyos`,
  subtitle: (app, host) => `${app} wants to read one of your brands. After you answer, you'll go back to ${host}.`,
  canRead: "It will be able to read",
  reads: ["Strategy: purpose, mission, positioning, audience and values", "Voice, channel registers and key terms", "Colours, typefaces, tagline and logo files"],
  never: "It can't change anything, and it never sees drafts, discovery answers or call notes. You can disconnect it any time in the brand's Settings.",
  brand: "Brand",
  brandHint: "On a paid plan or a trial",
  paidOnly: (names) => `Not available on the free plan: ${names}.`,
  noBrands: "None of your brands is on a paid plan or a trial, so there's nothing to connect yet.",
  allow: "Allow",
  deny: "Deny",
  expired: "This request has expired. Start again from your AI app.",
  loading: "Loading…",
  leaving: "Going back to your AI app…",
  unverified: (host) => `Unverified app. Markyos can't confirm who runs ${host}. Allow it only if you started this yourself from that app just now.`,
};

const ar: ConnectCopy = {
  title: (app) => `ربط ${app} بماركيوس`,
  subtitle: (app, host) => `يطلب ${app} قراءة إحدى علاماتك. بعد أن تجيب، تعود إلى ${host}.`,
  canRead: "سيستطيع قراءة",
  reads: ["الاستراتيجية: الغاية والرسالة والتموضع والجمهور والقيم", "الصوت، والمستوى اللغوي لكل قناة، والمصطلحات", "الألوان والخطوط والشعار اللفظي وملفات الشعار"],
  never: "لا يستطيع تغيير أي شيء، ولا يرى المسودات ولا إجابات الاستبيان ولا ملاحظات المكالمات. ويمكنك فصله متى شئت من إعدادات العلامة.",
  brand: "العلامة",
  brandHint: "في خطة مدفوعة أو فترة تجربة",
  paidOnly: (names) => `غير متاح في الخطة المجانية: ${names}.`,
  noBrands: "لا توجد علامة لك في خطة مدفوعة أو فترة تجربة، فلا شيء للربط بعد.",
  allow: "اسمح",
  deny: "ارفض",
  expired: "انتهت صلاحية هذا الطلب. ابدأ من جديد من أداة الذكاء الاصطناعي.",
  loading: "يُحمَّل…",
  leaving: "تعود إلى أداتك…",
  unverified: (host) => `تطبيق غير موثَّق. لا يستطيع ماركيوس التأكد من صاحب ${host}. لا تسمح له إلا إن بدأت هذا بنفسك من ذلك التطبيق الآن.`,
};

export const connectCopy = (isAr: boolean) => (isAr ? ar : en);
