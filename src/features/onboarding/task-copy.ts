/**
 * The words on onboarding's brand tasks (Stitch a5d–a5f, second export,
 * 27 Dec 2026): first identity, first files, the handover and the welcome
 * for people who joined on an invitation. Arabic written first.
 */
type T = { en: string; ar: string };
const t = (en: string, ar: string): T => ({ en, ar });
/** A name in either script inside a sentence, kept from reordering the words around it. */
const iso = (name: string) => `\u2068${name}\u2069`;

export const TASK_COPY = {
  privateDraft: t("Private draft", "مسودة خاصة"),
  openBrand: t("Open the brand", "فتح العلامة"),
  openGuide: t("Open the guide", "فتح الدليل"),
  edit: t("Edit", "تعديل"),
  remove: t("Remove", "إزالة"),
};

/** Q01–Q03: the first identity. */
export const IDENTITY_COPY = {
  page: t("First identity", "الهوية الأولى"),
  title: t("Add what you have", "أضف ما لديك من الهوية"),
  sub: t("One logo, colour or font is enough for a draft. You can add the rest later.", "شعار أو لون أو خط واحد يكفي لإنشاء مسودة. يمكنك إكمال الباقي لاحقاً."),
  logo: t("Logo", "الشعار"),
  ready: t("Ready", "جاهز"),
  upload: t("Upload a logo", "رفع الشعار"),
  replace: t("Replace", "استبدال"),
  logoHint: t("SVG or PNG, up to 10 MB", "SVG أو PNG، حتى 10 ميغابايت"),
  logoRefused: t("Use an SVG or PNG file up to 10 MB.", "استخدم ملف SVG أو PNG حتى 10 ميغابايت."),
  logoUnreadable: t("Couldn't read that file. Export it again and retry.", "تعذّرت قراءة هذا الملف. صدّره من جديد وحاول مرة أخرى."),
  colors: t("Colours (HEX)", "الألوان (HEX)"),
  addColor: t("Add a colour", "إضافة لون"),
  noColors: t("No colours yet.", "لا ألوان بعد."),
  colorName: (n: number) => (n === 0 ? t("Primary", "أساسي") : n === 1 ? t("Secondary", "ثانوي") : t(`Colour ${n + 1}`, `لون ${n + 1}`)),
  fonts: t("Font", "الخط"),
  fontHint: t("The name is kept for display until you upload the font's own file.", "يُحفظ اسم الخط للعرض حتى رفع ملفه الخاص."),
  preview: t("Preview the guide", "معاينة الدليل"),
  manual: t("Start by hand", "ابدأ يدوياً"),
  needOne: t("Add a logo, a colour or a font first.", "أضف شعاراً أو لوناً أو خطاً أولاً."),
  live: t("Live preview", "معاينة مصغرة حية"),
  onlyYou: t("Only you can see this", "خاصة بك"),
  draftOf: t("Draft of the visual identity guide", "مسودة دليل الهوية البصرية"),
  palette: t("Palette", "لوحة الألوان"),
  chosenFont: t("Font", "الخط المعتمد"),
  sample: t("The quick brown fox", "أبجد هوز حطي كلمن"),
  // Q02
  unpublished: t("Private draft, not published", "مسودة خاصة غير منشورة"),
  thisIs: (name: string) => t(`This is ${iso(name)}'s draft`, `هذه مسودة ${iso(name)}`),
  onGrounds: t("The logo on light and dark", "الشعار على الخلفية الفاتحة والداكنة"),
  noLogo: t("No logo yet, so the name stands in for it.", "لا شعار بعد، لذا يظهر الاسم مكانه."),
  savedColors: t("Saved colours", "الألوان المحفوظة"),
  font: t("Font", "الخط"),
  fontSample: t("A line set in the brand's own font.", "سطر مكتوب بخط العلامة نفسه."),
  status: t("What the guide has", "حالة عناصر الدليل"),
  present: t("There", "موجود"),
  missing: t("Missing", "ناقص"),
  mainLogo: t("Main logo", "الشعار الرئيسي"),
  colorsCount: (n: number) => (n ? t(`Colours (${n} HEX)`, `الألوان (${n} HEX)`) : t("Colours", "الألوان")),
  voice: t("Brand voice", "نبرة الصوت"),
  examples: t("Examples in use", "أمثلة الاستخدام"),
  saveDraft: t("Save the draft", "حفظ المسودة"),
  backToEdit: t("Back to editing", "رجوع للتعديل"),
  // Q03
  savedIn: (name: string) => t(`We saved your work in ${iso(name)}`, `حفظنا عملك في ${iso(name)}`),
  draftGuide: (name: string) => t(`${iso(name)} guide, draft`, `مسودة دليل ${iso(name)}`),
  hasLogo: t("logo", "شعار"),
  hasColors: (n: number) => t(n === 1 ? "1 colour" : `${n} colours`, n === 1 ? "لون واحد" : n === 2 ? "لونان" : n <= 10 ? `${n} ألوان` : `${n} لوناً`),
  hasFont: t("font", "خط"),
  kept: t("Saved", "محفوظ"),
  voiceAsk: t("The visual identity is in. Set the voice too?", "أضفت الهوية البصرية. هل تريد ضبط نبرة الكتابة؟"),
  voiceLine: t("Optional: it sets how the brand writes.", "خطوة اختيارية لتأسيس أسلوب العلامة."),
  setVoice: t("Set the voice", "ضبط النبرة"),
  reviewHandover: t("Review the handover", "مراجعة التسليم"),
};

/** F01: the first files. */
export const FILES_COPY = {
  page: t("First files", "الملفات الأولى"),
  title: t("Which file does your team need first?", "أي ملف يحتاجه فريقك أولاً؟"),
  sub: t("Upload the brand's files to keep them in order and share links inside the team.", "ارفع ملفات العلامة لتنظيمها ومشاركة روابطها الداخلية مع الفريق."),
  open: t("Open the library", "فتح المكتبة"),
  drop: t("Brand files", "ملفات العلامة"),
  types: t("SVG, PNG, JPG, PDF or font files", "ملفات SVG أو PNG أو JPG أو PDF أو خطوط"),
  uploaded: (n: number) => t(`In the library (${n})`, `الملفات المحفوظة (${n})`),
  none: t("Nothing here yet. The first file you add shows up here.", "لا ملفات بعد. يظهر هنا أول ملف تضيفه."),
  kept: t("Saved", "محفوظ"),
  view: t("View the file", "عرض الملف"),
  copy: t("Copy the team link", "نسخ رابط داخلي"),
  copied: t("Link copied. It opens the library for people on this brand.", "نُسخ الرابط. يفتح المكتبة لأعضاء هذه العلامة."),
  copyFailed: t("Couldn't copy the link.", "تعذّر نسخ الرابط."),
  actions: (name: string) => t(`${name}: actions`, `إجراءات ${name}`),
  unreadable: t("Couldn't read this file. Try again.", "تعذّرت قراءة الملف. حاول مرة أخرى."),
  failed: t("Not uploaded", "لم تُرفع"),
};

/** T01: what the client will receive. */
export const HANDOVER_COPY = {
  page: t("Handover", "التسليم"),
  title: t("Review what your client receives", "راجع ما سيستلمه العميل"),
  project: (name: string) => t(`Project: ${iso(name)}`, `المشروع: ${iso(name)}`),
  summaryReady: t("Summary ready", "الملخص جاهز"),
  summaryEmpty: t("Nothing to hand over yet", "لا شيء للتسليم بعد"),
  noTransfer: t("Ownership doesn't move now", "لن تنتقل الملكية الآن"),
  ready: t("Ready", "جاهز"),
  missing: t("Missing", "ناقص"),
  identity: t("Visual guide", "الدليل البصري"),
  files: t("Files", "الأصول والملفات"),
  voice: t("Writing voice", "نبرة الكتابة"),
  identityLine: (logos: number, colors: number) => t(`${logos ? "Logo" : "No logo"}, ${colors} ${colors === 1 ? "colour" : "colours"}`, `${logos ? "الشعار" : "بلا شعار"}، عدد الألوان ${colors}`),
  identityNone: t("No logo or colours yet", "لا شعار ولا ألوان بعد"),
  filesLine: (n: number) => t(`${n} ${n === 1 ? "file" : "files"} in the library`, `عدد الملفات في المكتبة ${n}`),
  filesNone: t("No files yet", "لا ملفات بعد"),
  voiceLine: (n: number) => t(`${n} voice ${n === 1 ? "trait" : "traits"}`, `عدد سمات النبرة ${n}`),
  voiceNone: t("Not set yet (optional for a handover)", "لم تُضبط بعد (اختياري للتسليم)"),
  add: t("Add", "إضافة"),
  back: t("Back to the workspace", "العودة إلى مساحة العمل"),
  copy: t("Copy the handover summary", "نسخ ملخص التسليم"),
  copied: t("Summary copied. Paste it to your client.", "نُسخ الملخص. ألصقه في رسالة لعميلك."),
  copyFailed: t("Couldn't copy the summary.", "تعذّر نسخ الملخص."),
  handOver: t("Mark as handed over", "تعليم المشروع كمُسلَّم"),
  handedOver: t("Handed over", "تم التسليم"),
  confirmTitle: t("Hand over this project?", "تسليم هذا المشروع؟"),
  confirmBody: t("The project is marked as handed over today. The guideline and its links keep working, and the brand stays in your account.", "يُسجَّل المشروع كمُسلَّم اليوم. يبقى الدليل وروابطه تعمل كما هي، وتبقى العلامة في حسابك."),
  confirmLabel: t("Hand over", "التسليم"),
  done: t("Project handed over.", "تم تسليم المشروع."),
  textTitle: (name: string) => t(`${name}: handover summary`, `ملخص تسليم ${name}`),
  guideLink: t("Guide", "الدليل"),
};

/** I02 and I03: someone who joined on an invitation. */
export const WELCOME_COPY = {
  page: t("Welcome", "أهلاً بك"),
  // I02, a company's employee
  companyTitle: (name: string) => t(`Welcome to ${iso(name)}`, `مرحباً بك في علامة ${iso(name)}`),
  companySub: t("The guide and the voice are here, so you can start working. There's nothing to set up.", "الدليل والنبرة هنا لتبدأ العمل مباشرة دون إعادة إعداد."),
  companyRole: t("Company team", "فريق الشركة"),
  openGuide: t("Open the guide", "فتح الدليل"),
  openGuideLine: t("How the brand looks and is used", "شكل العلامة وطريقة استخدامها"),
  getLogo: t("Get the logo", "تنزيل الشعار"),
  getLogoLine: t("The right file for each place", "الملف المناسب لكل موضع"),
  checkText: t("Check a text", "فحص نص"),
  checkTextLine: t("See if it sounds like the brand", "اعرف إن كان بنبرة العلامة"),
  companyNote: t("If something isn't open to you, ask the person who runs the brand.", "إذا لم يتوفر إجراء مسموح لدورك، تواصل مع مسؤول المساحة."),
  goOn: t("Go to the workspace", "الذهاب إلى مساحة العمل"),
  // I03, a studio's collaborator
  studioTitle: t("Your projects", "مشاريعك"),
  studioTitleWith: (name: string) => t(`Your projects with ${iso(name)}`, `مشاريعك مع ${iso(name)}`),
  studioSub: t("You see only the projects you were added to.", "تظهر لك المشاريع المصرح بها فقط."),
  openProject: t("Open the project", "فتح المشروع"),
  roles: { owner: t("Owner", "مالك"), editor: t("Editor", "محرر"), studio: t("Studio", "استوديو"), viewer: t("Viewer", "مشاهد"), client: t("Client", "عميل") },
};
