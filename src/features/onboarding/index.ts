// Public API of the onboarding feature (designer's spec v1.1, 26 Dec 2026).
// Code outside features/onboarding/ imports from "@/features/onboarding".

// The wizard screens, rendered by /start/about and /start/first.
export { OnboardingWizard } from "./components/onboarding-wizard";

// What the signed-in app adds: back to an unfinished step, else the first-steps card.
export { OnboardingLayer } from "./components/onboarding-layer";

// Funnel events from other features (a form shared, answers opened…).
export { trackOnboarding } from "./api/onboarding.api";
