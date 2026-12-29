// Every word the People page says, in English and Arabic (spec §7).

const en = {
  title: "People",
  description: "Manage your studio's members, your clients and what each can do on every brand.",
  invite: "Invite a person",
  roles: { editor: "Editor", studio: "Studio", viewer: "Viewer", client: "Client" },
  roleHelp: {
    editor: { name: "Editor", line: "Works on the strategy, assets and guideline of the chosen brands." },
    studio: { name: "Studio", line: "Works on the brand, not counted as an editor." },
    viewer: { name: "Viewer", line: "Reads the guideline and strategy and downloads assets, changes nothing." },
    client: { name: "Client", line: "Reviews the work and approves it or asks for a change, without editing tools." },
  },
  search: "Search name or email…",
  searchLabel: "Search people",
  role: "Role",
  allRoles: "All",
  table: {
    label: "People",
    itemLabel: "people",
    person: "Person",
    brands: "Brands and roles",
    status: "Status",
    active: "Active",
    waiting: "Invite pending",
  },
  actions: {
    manage: "Manage access",
    removeAll: "Remove from all brands",
  },
  empty: {
    noBrandsTitle: "No brands of your own yet",
    noBrandsBody: "Create a brand, then invite people to work on it.",
    noPeopleTitle: "Nobody else is on your brands yet",
    noPeopleBody: "Invite someone to work on one or more brands.",
    noMatchTitle: (q: string) => (q ? `No people match “${q}”.` : "No people match these filters."),
    noMatchBody: "Try another name, or clear the filters.",
    clear: "Clear filters",
  },
  sheet: {
    title: (name: string) => `${name}'s access`,
    description: "Their role on each of your brands. Choose Remove to take them off one.",
    remove: "Remove from this brand",
    save: "Save changes",
    nothing: "Nothing changed.",
    removeAllHint: "Taking them off every brand is in the row's menu.",
  },
  confirm: {
    removeTitle: (name: string, n: number) => (n === 1 ? `Remove ${name} from 1 brand?` : `Remove ${name} from ${n} brands?`),
    removeBody: "They lose access straight away. You can invite them again later.",
    removeAllTitle: (name: string) => `Remove ${name} from all your brands?`,
    remove: "Remove",
  },
  inviteDialog: {
    title: "Invite a new person",
    description: "They get an email to set their password and sign in straight away.",
    emails: "Email",
    name: "Name (optional)",
    namePlaceholder: "e.g. Reem Al-Otaibi",
    role: "Role and access",
    brands: "Brands they can open",
    submit: "Send invite",
    emailsRequired: "Enter an email.",
    emailInvalid: (email: string) => `“${email}” isn't a valid email.`,
    brandsRequired: "Tick at least one brand.",
    editorsFull: (brand: string) => `${brand} has no editor seats left. Choose Viewer or Client.`,
    editorsNeedPlan: (brand: string) => `${brand} has no plan, so it has no editors. Subscribe it on its Team page, or choose Viewer or Client.`,
    soloNoEditors: "Your account works solo, so it can't add editors. Choose Viewer or Client.",
    alreadyOn: (email: string, brand: string) => `${email} is already on ${brand}.`,
  },
  toasts: {
    saved: "Access updated.",
    removed: (name: string) => `${name} was removed.`,
    invited: (people: number, brands: number) =>
      `${people === 1 ? "1 person" : `${people} people`} added to ${brands === 1 ? "1 brand" : `${brands} brands`}.`,
  },
};

type PeopleCopy = typeof en;

const ar: PeopleCopy = {
  title: "الأشخاص",
  description: "أدِر أعضاء الاستوديو والعملاء وصلاحياتهم عبر البراندات.",
  invite: "دعوة شخص",
  roles: { editor: "محرّر", studio: "استوديو", viewer: "مشاهد", client: "عميل" },
  roleHelp: {
    editor: { name: "محرّر", line: "يعمل على الاستراتيجية والأصول والدليل داخل البراندات المحددة." },
    studio: { name: "استوديو", line: "يعمل على البراند دون أن يُحتسب محرّرًا." },
    viewer: { name: "مشاهد", line: "يقرأ الدليل والاستراتيجية ويحمّل الأصول دون تعديل." },
    client: { name: "عميل", line: "يراجع المخرجات ويعتمدها أو يطلب تعديلًا بدون أدوات التحرير." },
  },
  search: "ابحث بالاسم أو البريد…",
  searchLabel: "البحث عن أشخاص",
  role: "الدور",
  allRoles: "الكل",
  table: {
    label: "الأشخاص",
    itemLabel: "أشخاص",
    person: "الشخص",
    brands: "البراندات والدور",
    status: "الحالة",
    active: "نشط",
    waiting: "دعوة معلّقة",
  },
  actions: {
    manage: "إدارة الوصول",
    removeAll: "إزالة من كل البراندات",
  },
  empty: {
    noBrandsTitle: "لا توجد براندات خاصة بك بعد",
    noBrandsBody: "أنشئ براندًا ثم ادعُ أشخاصًا للعمل عليه.",
    noPeopleTitle: "لا أحد غيرك على برانداتك بعد",
    noPeopleBody: "ادعُ شخصًا للعمل على براند أو أكثر.",
    noMatchTitle: (q) => (q ? `لا يوجد أشخاص يطابقون «${q}».` : "لا يوجد أشخاص يطابقون عوامل التصفية."),
    noMatchBody: "جرّب اسمًا آخر أو امسح عوامل التصفية.",
    clear: "مسح عوامل التصفية",
  },
  sheet: {
    title: (name) => `وصول \u2068${name}\u2069`,
    description: "دوره على كل براند من برانداتك. اختر «إزالة» لإخراجه من أحدها.",
    remove: "إزالة من هذا البراند",
    save: "حفظ التغييرات",
    nothing: "لم يتغيّر شيء.",
    removeAllHint: "إزالته من كل البراندات موجودة في قائمة الصف.",
  },
  confirm: {
    removeTitle: (name, n) => (n === 1 ? `إزالة \u2068${name}\u2069 من براند واحد؟` : `إزالة \u2068${name}\u2069 من ${n} براندات؟`),
    removeBody: "يفقد الوصول فورًا. يمكنك دعوته مجددًا لاحقًا.",
    removeAllTitle: (name) => `إزالة \u2068${name}\u2069 من كل برانداتك؟`,
    remove: "إزالة",
  },
  inviteDialog: {
    title: "دعوة شخص جديد",
    description: "يصل المدعو بريد إلكتروني لتعيين كلمة المرور والدخول مباشرة.",
    emails: "البريد الإلكتروني",
    name: "الاسم (اختياري)",
    namePlaceholder: "مثال: ريم العتيبي",
    role: "الدور والصلاحية",
    brands: "البراندات المُتاحة",
    submit: "إرسال الدعوة",
    emailsRequired: "أدخل البريد الإلكتروني.",
    emailInvalid: (email) => `«\u2068${email}\u2069» ليس بريدًا إلكترونيًا صحيحًا.`,
    brandsRequired: "حدّد براندًا واحدًا على الأقل.",
    editorsFull: (brand) => `لا توجد مقاعد محرّرين متبقية في \u2068${brand}\u2069. اختر مشاهد أو عميل.`,
    editorsNeedPlan: (brand) => `\u2068${brand}\u2069 بلا خطة، فليس له محرّرون. اشترك له من صفحة الفريق، أو اختر مشاهد أو عميل.`,
    soloNoEditors: "حسابك يعمل منفردًا، فلا يمكنه إضافة محرّرين. اختر مشاهد أو عميل.",
    alreadyOn: (email, brand) => `\u2068${email}\u2069 موجود بالفعل في \u2068${brand}\u2069.`,
  },
  toasts: {
    saved: "تم تحديث الوصول.",
    removed: (name) => `تمت إزالة \u2068${name}\u2069.`,
    invited: (people, brands) => `تمت إضافة ${people === 1 ? "شخص واحد" : `${people} أشخاص`} إلى ${brands === 1 ? "براند واحد" : `${brands} براندات`}.`,
  },
};

const PEOPLE_COPY = { en, ar } as const;

export { PEOPLE_COPY };
export type { PeopleCopy };
