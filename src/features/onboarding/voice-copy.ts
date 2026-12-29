/**
 * The brand voice task's words (Stitch a5b, 27 Dec 2026): paste guidelines or
 * answer five questions, review the draft, then try it on a real text.
 * Arabic written first. Option values match apps/ai/voice_setup.py.
 */
type T = { en: string; ar: string };
type Opt = { value: string } & T;
const t = (en: string, ar: string): T => ({ en, ar });

export const VOICE_TRAITS: Opt[] = [
  { value: "Warm", ...t("Warm", "دافئ") },
  { value: "Confident", ...t("Confident", "واثق") },
  { value: "Calm", ...t("Calm", "هادئ") },
  { value: "Expert", ...t("Expert", "خبير") },
  { value: "Playful", ...t("Playful", "مرح") },
  { value: "Formal", ...t("Formal", "رسمي") },
  { value: "Simple", ...t("Simple", "بسيط") },
  { value: "Premium", ...t("Premium", "راقٍ") },
  { value: "Direct", ...t("Direct", "مباشر") },
  { value: "Inspiring", ...t("Inspiring", "ملهِم") },
];

export const VOICE_NEVER: Opt[] = [
  { value: "Stiff", ...t("Stiff", "متكلّف") },
  { value: "Pushy", ...t("Pushy", "ملحّ في البيع") },
  { value: "Cold", ...t("Cold", "بارد") },
  { value: "Arrogant", ...t("Arrogant", "متعالٍ") },
  { value: "Complicated", ...t("Complicated", "معقّد") },
  { value: "Childish", ...t("Childish", "طفولي") },
  { value: "Exaggerated", ...t("Exaggerated", "مبالغ") },
  { value: "Formal", ...t("Formal", "رسمي") },
];

export const VOICE_ARABIC: Opt[] = [
  { value: "msa", ...t("Modern Standard", "الفصحى") },
  { value: "gulf", ...t("Gulf", "الخليجية") },
  { value: "egyptian", ...t("Egyptian", "المصرية") },
  { value: "levantine", ...t("Levantine", "الشامية") },
  { value: "by_channel", ...t("Depends on the channel", "حسب القناة") },
];

export const VOICE_ENGLISH: Opt[] = [
  { value: "uk", ...t("UK", "بريطانية") },
  { value: "us", ...t("US", "أمريكية") },
];

/** Where the text will run. Sent to the check by name. */
export const TRY_CHANNELS: Opt[] = [
  { value: "Post", ...t("Post", "منشور") },
  { value: "Email", ...t("Email", "بريد") },
  { value: "Ad", ...t("Ad", "إعلان") },
];

export const VOICE_COPY = {
  page: t("Brand voice", "نبرة العلامة"),
  // V01
  pasteTitle: t("How does your brand speak?", "كيف تتحدث علامتك؟"),
  pasteHelper: t("Paste your voice guidelines in Arabic or English. Nabeeh suggests a draft, and you review it before it's saved.", "ألصق إرشادات النبرة بالعربية أو الإنجليزية. يقترح نبيه مسودة تراجعها قبل الحفظ."),
  pasteLabel: t("Written voice guidelines", "إرشادات النبرة المكتوبة"),
  pasteButton: t("Draft the voice", "إنشاء مسودة النبرة"),
  pasteEmpty: t("Paste your guidelines first.", "ألصق إرشاداتك أولاً."),
  filesLater: t("PDF and Word files can't be read here yet. Copy the text from them.", "لا يمكن قراءة ملفات PDF وWord هنا بعد. انسخ النص منها."),
  tooLong: t("That's a lot of text. Paste just the part about voice.", "النص طويل. ألصق الجزء الخاص بالنبرة فقط."),
  manual: t("Set it up by hand", "إعداد يدوي"),
  switchToQuestions: t("Answer questions instead", "أجب عن أسئلة بدلاً من ذلك"),
  switchToPaste: t("I have written guidelines", "لدي إرشادات مكتوبة"),
  reading: t("Nabeeh is reading…", "نبيه يقرأ…"),
  // V02
  questionsTitle: t("Describe how your brand sounds", "صف لنا أسلوب علامتك"),
  questionsHelper: t("Five quick groups make a first voice you can edit. It isn't a full strategy.", "خمس مجموعات سريعة تُنتج نبرة مبدئية قابلة للتعديل، وليست استراتيجية كاملة."),
  q1: t("Pick up to three qualities", "اختر حتى ثلاث صفات"),
  q2: t("What style do you avoid?", "ما الأسلوب الذي تتجنبه؟"),
  q3: t("How do you write in Arabic and English?", "كيف تكتب بالعربية والإنجليزية؟"),
  arabic: t("Arabic style", "أسلوب العربية"),
  english: t("English style", "أسلوب الإنجليزية"),
  notSet: t("Not sure yet", "لم أحدد بعد"),
  q4: t("Words you use or avoid (optional)", "كلمات تستخدمها أو تتجنبها (اختياري)"),
  q4placeholder: t("e.g. We say “members”, not “users”", "مثال: نقول «عملاؤنا» لا «زبائننا»"),
  q5: t("An example you like (optional)", "مثال يعجبك (اختياري)"),
  q5placeholder: t("Paste a sentence whose style you like", "ألصق جملة يعجبك أسلوبها"),
  questionsButton: t("Suggest a voice", "اقتراح نبرة"),
  pickTrait: t("Pick at least one quality.", "اختر صفة واحدة على الأقل."),
  conflict: (names: string) => t(`${names} is in both lists. Keep it in one.`, `${names} في القائمتين. أبقِها في واحدة فقط.`),
  // V03
  fromNabeeh: t("Nabeeh's suggestion", "اقتراح نبيه"),
  byHand: t("Set up by hand", "إعداد يدوي"),
  reviewTitle: t("Does this sound like your brand?", "هل تشبه هذه النبرة علامتك؟"),
  reviewSub: t("Saving is your call. Change any card or word before you approve the voice.", "قرار الحفظ لك. عدّل أي بطاقة أو كلمة قبل اعتماد النبرة."),
  manualTitle: t("Write your brand's voice", "اكتب نبرة علامتك"),
  manualSub: t("Name one to three traits, with an example of each.", "سمِّ من سمة إلى ثلاث، مع مثال على كل منها."),
  redo: t("Answer again", "إعادة الأسئلة"),
  repaste: t("Change the text", "تعديل النص"),
  traitName: t("Trait", "السمة"),
  weAre: t("We are", "نحن"),
  weAreNot: t("We're not", "لسنا"),
  preferred: t("Words we use", "كلمات مفضلة"),
  banned: t("Words we avoid", "كلمات ممنوعة"),
  noWords: t("None yet", "لا كلمات بعد"),
  editWords: t("Edit the words", "تعديل الكلمات"),
  doneWords: t("Done", "تم"),
  addWord: t("Add a word", "إضافة كلمة"),
  say: t("Say", "قل"),
  sayAr: t("In Arabic", "بالعربية"),
  avoid: t("Not", "لا تقل"),
  saveBack: t("Save and go to the brand", "حفظ والعودة للعلامة"),
  approve: t("Approve the voice", "اعتماد النبرة"),
  retry: t("Try again", "إعادة المحاولة"),
  fallback: t("We couldn't finish the draft this time. Fill it in yourself, or try again in a moment.", "لم نكمل المسودة هذه المرة. أكملها بنفسك، أو أعد المحاولة بعد قليل."),
  needOneTrait: t("Name at least one trait.", "اكتب سمة واحدة على الأقل."),
  // V04
  tryTitle: t("Try your brand's voice on a text", "جرّب نبرة علامتك على نص"),
  trySub: t("Paste a text and pick where it runs, to see the approved guidelines at work.", "ألصق نصك واختر القناة لترى تطبيقاً مباشراً للإرشادات المعتمدة."),
  editVoice: t("Edit the voice", "تعديل النبرة"),
  approved: t("Approved voice:", "النبرة المعتمدة:"),
  channel: t("Channel", "القناة"),
  text: t("Your text", "ألصق نصك"),
  sample: t("Use an example", "استخدم مثالاً"),
  sampleText: t(
    "Hey everyone!!! Our AMAZING new collection just dropped and honestly it's the best thing ever. Don't miss out, buy now before it's gone forever!!!",
    "مرحباً بالجميع!!! وصلت تشكيلتنا الجديدة المذهلة وهي بصراحة أفضل شيء على الإطلاق. لا تفوّتوها، اشتروا الآن قبل أن تنفد للأبد!!!"
  ),
  usesOneOf: (left: number, limit: number) =>
    t(`This uses one of the month's tone checks (${left} of ${limit} left). The text isn't saved.`, `يستخدم هذا الفحص واحداً من فحوص النبرة لهذا الشهر (متبقي ${left} من ${limit}). لا يُحفظ النص.`),
  usesOne: t("This uses one of the month's tone checks. The text isn't saved.", "يستخدم هذا الفحص واحداً من فحوص النبرة لهذا الشهر. لا يُحفظ النص."),
  check: t("Check the text", "فحص النص"),
  checking: t("Nabeeh is checking…", "نبيه يفحص…"),
  // V05
  resultTitle: t("Nabeeh's review of the text", "مراجعة نبيه للنص"),
  exampleBadge: t("Example text", "مثال تدريبي"),
  original: t("Original text", "النص الأصلي"),
  note: t("Linked to a voice rule", "ملاحظة مرتبطة بقاعدة النبرة"),
  rule: { trait: (name: string) => t(`Rule: ${name || "voice trait"}`, `القاعدة: ${name || "سمة النبرة"}`), term: t("Rule: words we avoid", "القاعدة: كلمات ممنوعة"), register: t("Rule: writing level", "القاعدة: المستوى اللغوي"), clarity: t("Clarity", "الوضوح") },
  noNotes: t("Nothing to change. This reads like the brand.", "لا شيء يحتاج إلى تغيير. النص يشبه العلامة."),
  suggested: t("Suggested text", "المقترح البديل"),
  copySuggested: t("Copy the suggestion", "نسخ المقترح"),
  copied: t("Suggestion copied.", "نُسخ المقترح."),
  copyFailed: t("Couldn't copy the text.", "تعذّر نسخ النص."),
  editText: t("Edit the text", "تعديل النص"),
  openBrand: t("Open the brand", "فتح العلامة"),
};
