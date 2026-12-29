// Public API of the onboarding feature (designer's spec v1.1, 26 Dec 2026,
// and the second Stitch export, 27 Dec 2026).
// Code outside features/onboarding/ imports from "@/features/onboarding".
import dynamic from "next/dynamic";

// The wizard screens, rendered by /start/about and /start/first.
export { OnboardingWizard } from "./components/onboarding-wizard";

// What the signed-in app adds: back to an unfinished step, else the first-steps card.
export { OnboardingLayer } from "./components/onboarding-layer";

// The addresses that are one first task each and take the whole window.
export { TASK_PAGE } from "./utils/steps";

// The dark bar on every page of the demo brand.
export { DemoBanner } from "./components/demo-banner";

// Brings back the first-steps card someone hid (the account menu).
export { useHiddenFirstSteps } from "./hooks/use-hidden-first-steps";

// Funnel events from other features (a form shared, answers opened…).
export { trackOnboarding } from "./api/onboarding.api";

// Each page below loads on its own: the app's frame imports this file for the
// layer above, and must not carry them.

// The first tasks on a brand, each under /w/[slug]/.
export const VoiceSetup = dynamic(() => import("./components/voice-setup").then((m) => m.VoiceSetup));
export const StrategySetup = dynamic(() => import("./components/strategy-setup").then((m) => m.StrategySetup));
export const FirstIdentity = dynamic(() => import("./components/first-identity").then((m) => m.FirstIdentity));
export const FirstFiles = dynamic(() => import("./components/first-files").then((m) => m.FirstFiles));
export const Handover = dynamic(() => import("./components/handover").then((m) => m.Handover));

// /brands/demo: opens the person's demo brand.
export const DemoOpener = dynamic(() => import("./components/demo-opener").then((m) => m.DemoOpener));

// /welcome, for someone who joined on an invitation.
export const Welcome = dynamic(() => import("./components/welcome").then((m) => m.Welcome));
