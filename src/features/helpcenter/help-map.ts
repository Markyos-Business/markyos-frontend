/*
 * Which Help Center article each screen's ? button opens (in-app entry point).
 *
 * One place, so the content team and developers change it together. The
 * value is the article's slug in either language (English is simplest); the
 * panel shows it in the reader's language, or in the language it has with a
 * note when it isn't translated. A slug with no published article opens the
 * panel's search instead, so a missing article is never a dead end. Slugs
 * checked against the live Help Center on 29 Dec 2026.
 *
 * Adding a screen: add a key here, then put <HelpButton screen="…" /> in that
 * screen's header.
 */
export const HELP_SCREENS = {
  "brand.overview": "tour-markyos",
  "brand.drafts": "review-drafts",
  "brand.nabeeh": "ask-nabeeh",
  "brand.questionnaires": "design-and-send",
  "brand.questionEditor": "edit-questions",
  "brand.strategy": "write-strategy",
  "brand.departments": "department-pages",
  "brand.logo": "set-up-logo",
  "brand.colors": "colors",
  "brand.fonts": "fonts",
  "brand.assets": "upload-assets",
  "brand.mockups": "mockups",
  "brand.copyCheck": "copy-checker",
  "brand.toneCheck": "tone-check",
  "brand.askBrand": "ask-your-brand",
  "brand.colorCheck": "check-asset-colors",
  "brand.team": "invite-team-and-roles",
  "brand.settings": "protect-and-share-guideline",
  // The first-run screens (features/onboarding).
  "start.company": "tour-markyos",
  "start.strategy": "write-strategy",
  "start.voice": "tone-check",
  "start.files": "upload-assets",
  "start.identity": "set-up-logo",
} as const;

export type HelpScreen = keyof typeof HELP_SCREENS;
