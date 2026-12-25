/**
 * The mockup builder's words. One shape in both languages; copy.test.ts holds
 * them to it. The Arabic name is «صانع النماذج» (decided 2 Dec 2026).
 */
import type { MockupKey } from "./utils/templates";

export type SceneKey = "card" | "sign" | "post" | "letterhead";

type MockupsCopy = {
  section: string;
  title: string;
  description: string;
  language: string;
  languages: { en: string; ar: string };
  details: string;
  detailsHint: string;
  fields: { person: string; role: string; phone: string; email: string; website: string; headline: string };
  templates: Record<MockupKey, string>;
  download: string;
  downloaded: (name: string) => string;
  failed: string;
  drawing: string;
  noLogoTitle: string;
  noLogoBody: string;
  addLogo: string;
  fromBrand: string;
  defaults: { person: string; role: string; phone: string };
  scenesTitle: string;
  scenesHint: string;
  scenes: Record<SceneKey, string>;
  makeScene: string;
  makeAnother: string;
  making: string;
  sceneLeft: (left: number, limit: number) => string;
  sceneCost: string;
  scenePreview: string;
  sceneMade: string;
  sceneNote: string;
  gallery: string;
  filters: { all: string; print: string; social: string; signage: string };
  applied: string;
  chosen: (name: string) => string;
};

const en: MockupsCopy = {
  gallery: "Templates",
  filters: { all: "All", print: "Print", social: "Social", signage: "Signage" },
  applied: "Identity applied",
  chosen: (name) => `${name}, chosen`,
  section: "Mockups",
  title: "Mockups",
  description: "See the identity on a business card, a sign, a post and stationery before anyone prints it. Every mockup is drawn from the brand's approved logo, colours and fonts.",
  language: "Language",
  languages: { en: "English", ar: "Arabic" },
  details: "Sample details",
  detailsHint: "Shown on the business card, the letterhead and the post. Nothing here is saved.",
  fields: { person: "Name", role: "Role", phone: "Phone", email: "Email", website: "Website", headline: "Post headline" },
  templates: {
    "card-front": "Business card, front",
    "card-back": "Business card, back",
    post: "Social post",
    sign: "Shop sign",
    letterhead: "Letterhead",
  },
  download: "Download PNG",
  downloaded: (name) => `${name} downloaded.`,
  failed: "The mockup couldn't be drawn. Check the logo file and try again.",
  drawing: "Drawing…",
  noLogoTitle: "Add a logo first",
  noLogoBody: "Mockups are drawn from the brand's logo, colours and fonts. Upload the logo on Visual identity, then come back.",
  addLogo: "Go to Visual identity",
  fromBrand: "From the brand: logo, colours and fonts",
  defaults: { person: "Nour Haddad", role: "Brand manager", phone: "+966 55 123 4567" },
  scenesTitle: "AI scenes",
  scenesHint: "Nabeeh paints a photo around the mockup: a desk, a shop front, a hand. The logo, colours and type stay exactly your files; the AI only paints what's around them.",
  scenes: { card: "Business card on a desk", sign: "Sign on a shop front", post: "Post on a phone", letterhead: "Letterhead on a desk" },
  makeScene: "Make the scene",
  makeAnother: "Make another",
  making: "Painting… about 30 seconds",
  sceneLeft: (left, limit) => `${left} of ${limit} AI mockups left this month`,
  sceneCost: "Uses 1 AI mockup · about 30 seconds",
  scenePreview: "The scene is painted around this mockup.",
  sceneMade: "Scene ready.",
  sceneNote: "Each scene uses one of the month's AI mockups. Scenes aren't saved: download the ones you want to keep.",
};

const ar: MockupsCopy = {
  gallery: "القوالب",
  filters: { all: "الكل", print: "مطبوعات", social: "شبكات التواصل", signage: "لافتات" },
  applied: "الهوية مطبّقة",
  chosen: (name) => `${name}، مختار`,
  section: "صانع النماذج",
  title: "صانع النماذج",
  description: "شاهد الهوية على بطاقة عمل ولافتة ومنشور وأوراق رسمية قبل أن تُطبع. كل نموذج يُرسم من شعار العلامة وألوانها وخطوطها المعتمدة.",
  language: "اللغة",
  languages: { en: "الإنجليزية", ar: "العربية" },
  details: "بيانات تجريبية",
  detailsHint: "تظهر على بطاقة العمل والورقة الرسمية والمنشور، ولا يُحفظ منها شيء.",
  fields: { person: "الاسم", role: "المسمى", phone: "الهاتف", email: "البريد", website: "الموقع", headline: "عنوان المنشور" },
  templates: {
    "card-front": "بطاقة العمل، الوجه",
    "card-back": "بطاقة العمل، الظهر",
    post: "منشور للتواصل الاجتماعي",
    sign: "لافتة المتجر",
    letterhead: "الورقة الرسمية",
  },
  download: "نزّل PNG",
  downloaded: (name) => `نُزّل «${name}».`,
  failed: "تعذّر رسم النموذج. تحقق من ملف الشعار وحاول مرة أخرى.",
  drawing: "يُرسم…",
  noLogoTitle: "أضف الشعار أولاً",
  noLogoBody: "تُرسم النماذج من شعار العلامة وألوانها وخطوطها. ارفع الشعار في الهوية البصرية، ثم عُد إلى هنا.",
  addLogo: "إلى الهوية البصرية",
  fromBrand: "من العلامة: الشعار والألوان والخطوط",
  defaults: { person: "نور حداد", role: "مديرة العلامة", phone: "+966 55 123 4567" },
  scenesTitle: "مشاهد بالذكاء الاصطناعي",
  scenesHint: "يرسم نبيه صورة حول النموذج: مكتب، أو واجهة متجر، أو يد. يبقى الشعار والألوان والخطوط ملفاتك كما هي؛ الذكاء يرسم ما حولها فقط.",
  scenes: { card: "بطاقة عمل على مكتب", sign: "لافتة على واجهة متجر", post: "منشور على هاتف", letterhead: "ورقة رسمية على مكتب" },
  makeScene: "اصنع المشهد",
  makeAnother: "اصنع غيره",
  making: "يرسم… نحو 30 ثانية",
  sceneLeft: (left, limit) => `بقي ${left} من ${limit} نموذجاً بالذكاء الاصطناعي هذا الشهر`,
  sceneCost: "يستخدم نموذجاً واحداً بالذكاء الاصطناعي · نحو 30 ثانية",
  scenePreview: "يُرسم المشهد حول هذا النموذج.",
  sceneMade: "المشهد جاهز.",
  sceneNote: "كل مشهد يستخدم واحداً من نماذج الذكاء الاصطناعي لهذا الشهر. لا تُحفظ المشاهد: نزّل ما تريد الاحتفاظ به.",
};

export const mockupsCopy = (isAr: boolean) => (isAr ? ar : en);
