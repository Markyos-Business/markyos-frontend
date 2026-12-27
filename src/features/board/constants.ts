import type { WorkspaceStage } from "@/types";

export const STAGES: { key: WorkspaceStage; label: string; arLabel: string; hint: string; arHint: string }[] = [
  { key: "discovery", label: "Discovery", arLabel: "الاكتشاف", hint: "Questionnaire and analysis", arHint: "الاستبيان والتحليل" },
  { key: "strategy", label: "Strategy", arLabel: "الاستراتيجية", hint: "Positioning and tone", arHint: "التموضع والنبرة" },
  { key: "design", label: "Design", arLabel: "التصميم", hint: "Logo and colours", arHint: "الشعار والألوان" },
  { key: "review", label: "Review", arLabel: "المراجعة", hint: "Client approval", arHint: "اعتماد العميل" },
  { key: "delivered", label: "Delivered", arLabel: "مُسلّم", hint: "Ready to publish", arHint: "جاهز للنشر" },
  { key: "live", label: "Live", arLabel: "منشور", hint: "A live guideline", arHint: "دليل حيّ" },
];
