import type { DiscoveryForm, LogoChoice, PublicForm } from "../types";

/** The form as its client gets it, for the studio's own preview. */
export const asPublic = (form: DiscoveryForm, logos: LogoChoice[], studioName: string): PublicForm => ({
  name: form.name,
  studioName,
  languages: form.languages,
  primaryLanguage: form.primaryLanguage,
  theme: form.theme,
  logoUrl: logos.find((l) => l.id === form.theme.logoAssetId)?.url ?? null,
  status: form.status,
  closesAt: form.settings.closesAt,
  allowSaveAndResume: form.settings.allowSaveAndResume,
  sections: form.sections.map((s) => ({ id: s.id, title: s.title, questions: s.questions })),
});
