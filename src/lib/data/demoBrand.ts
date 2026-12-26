/**
 * The onboarding demo brand, «سنبلة» / Sunbula: a fictional specialty café in
 * Riyadh (decided by the owner, 27 Dec 2026; designer's spec section 8). Laid
 * over a blank brand document; the server stores it as the person's demo.
 */
import type { Lang, Workspace } from "@/types";

export const DEMO_SLUG = "sunbula";

export function sunbulaContent(lang: Lang): Partial<Workspace> {
  return {
    name: lang === "ar" ? "سنبلة" : "Sunbula",
    slug: DEMO_SLUG,
    initials: lang === "ar" ? "س" : "S",
    primaryLocale: lang,
    industry: lang === "ar" ? "مقهى مختص ومخبز" : "Specialty café and bakery",
    tagline: lang === "ar" ? "فنجان طيّب، وخبز اليوم." : "A good cup, and today's bread.",
    foundedYear: "2021",
    colors: [
      { id: "demo-wheat", name: "Wheat", hex: "#D9A441", isPrimary: true, usage: "Highlights and the logo.", usageAr: "للإبراز والشعار." },
      { id: "demo-roast", name: "Roast", hex: "#3B2A20", usage: "Text and dark grounds.", usageAr: "للنصوص والخلفيات الداكنة." },
      { id: "demo-crumb", name: "Crumb", hex: "#F6EFE4", usage: "Light grounds.", usageAr: "للخلفيات الفاتحة." },
      { id: "demo-sage", name: "Sage", hex: "#7C8B6F", usage: "Seasonal accents.", usageAr: "للمسات الموسمية." },
    ],
    strategy: {
      purpose: "Give the neighbourhood a calm corner, a good cup and bread baked that morning.",
      purposeAr: "أن نمنح الحيّ ركناً هادئاً، وفنجاناً طيباً، وخبزاً خُبز في الصباح نفسه.",
      mission: "We roast our own beans and bake every morning in Riyadh, for people who want to slow down before the day starts.",
      missionAr: "نحمّص البن بأنفسنا ونخبز كل صباح في الرياض، لمن يريد أن يتمهّل قبل أن يبدأ يومه.",
      vision: "A Sunbula on every street that needs one.",
      visionAr: "سنبلة في كل شارع يحتاج إليها.",
      targetAudienceSummary: "Young professionals and students nearby on weekdays, families at the weekend.",
      targetAudienceSummaryAr: "الموظفون الشباب والطلاب في الحي أيام الأسبوع، والعائلات في نهايته.",
      positioningStatement: "For people in Riyadh who want a real cup without the fuss, Sunbula is the neighbourhood café that roasts and bakes its own, every day.",
      positioningStatementAr: "لمن يريد في الرياض فنجاناً حقيقياً بلا تكلّف، سنبلة مقهى الحي الذي يحمّص ويخبز بنفسه كل يوم.",
      uvp: "Roasted here, baked here, this morning.",
      uvpAr: "حُمّص هنا، وخُبز هنا، هذا الصباح.",
      coreValues: [
        { id: "demo-v1", title: "Craft", description: "We make it ourselves, and we take our time.", titleAr: "الصنعة", descriptionAr: "نصنعه بأنفسنا، ونأخذ وقتنا." },
        { id: "demo-v2", title: "Welcome", description: "Everyone gets the same warm hello.", titleAr: "الترحيب", descriptionAr: "الكل يلقى الترحيب الدافئ نفسه." },
        { id: "demo-v3", title: "Honesty", description: "Plain words about what's in the cup.", titleAr: "الصدق", descriptionAr: "كلام واضح عمّا في الفنجان." },
      ],
      personas: [
        {
          id: "demo-p1",
          name: "Reem",
          role: "Product designer, 27",
          description: "Stops in before work, wants her usual fast and a quiet table on Thursdays.",
          nameAr: "ريم",
          roleAr: "مصممة منتجات، ٢٧ سنة",
          descriptionAr: "تمرّ قبل العمل، وتريد طلبها المعتاد بسرعة وطاولة هادئة أيام الخميس.",
        },
      ],
      competitors: [],
      competitorColumns: [],
      objectives: [],
      positioningOptions: [],
      voiceTraits: [
        {
          id: "demo-t1",
          trait: "Warm, not casual",
          traitAr: "دافئون، لا متكلّفون",
          doExample: "Pull up a chair. Your usual is ready.",
          doExampleAr: "تفضّل واجلس، طلبك المعتاد جاهز.",
          dontExample: "Hey bestie!! Grab ur coffee!!",
          dontExampleAr: "يا هلا يا حبيبي!! تعال خذ قهوتك!!",
        },
        {
          id: "demo-t2",
          trait: "Proud of the craft",
          traitAr: "نعتزّ بالصنعة",
          doExample: "Roasted on Tuesday, in the back room.",
          doExampleAr: "حُمّص يوم الثلاثاء، في الغرفة الخلفية.",
          dontExample: "The most premium luxury coffee experience ever.",
          dontExampleAr: "أفخم تجربة قهوة فاخرة على الإطلاق.",
        },
        {
          id: "demo-t3",
          trait: "Plain and unhurried",
          traitAr: "واضحون ومتمهّلون",
          doExample: "Fresh bread from seven. Coffee all day.",
          doExampleAr: "خبز طازج من السابعة. وقهوة طوال اليوم.",
          dontExample: "HURRY!!! Limited time only, don't miss out!!!",
          dontExampleAr: "أسرعوا!!! لفترة محدودة، لا تفوّتوا الفرصة!!!",
        },
      ],
      keyTerms: [
        { id: "demo-k1", say: "specialty coffee", sayAr: "قهوة مختصة", avoid: "luxury, فاخرة" },
        { id: "demo-k2", say: "guests", sayAr: "ضيوفنا", avoid: "customers, زبائن" },
        { id: "demo-k3", say: "Sunbula", sayAr: "سنبلة", avoid: "", kind: "product", note: "Never translated or abbreviated." },
      ],
      digits: "western",
    },
  };
}
