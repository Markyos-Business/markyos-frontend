// Public API of the onboarding feature (designer's spec v1.1, 26 Dec 2026).
// Code outside features/onboarding/ imports from "@/features/onboarding".

// The wizard screens, rendered by /start/about and /start/first.
export { OnboardingWizard } from "./components/onboarding-wizard";

// What the signed-in app adds: back to an unfinished step, else the first-steps card.
export { OnboardingLayer } from "./components/onboarding-layer";

// Funnel events from other features (a form shared, answers opened…).
export { trackOnboarding } from "./api/onboarding.api";

// A new company's voice setup, rendered by /w/[slug]/voice-setup.
export { VoiceSetup } from "./components/voice-setup";
export { DemoOpener } from "./components/demo-opener";
export { DemoBanner } from "./components/demo-banner";

// The guided first tone check (spec 4.7), shown by Check → Tone check with ?first=1.
export { FirstCheckHint, FirstCheckNext, FIRST_CHECK_SAMPLE } from "./components/first-check";
