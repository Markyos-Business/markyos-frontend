/** Onboarding state from `/auth/me/onboarding/` (backend apps/accounts/onboarding.py). */

export type OnboardingSide = "studio" | "company";
export type OnboardingStep = "about" | "first" | "done";
export type FirstMove = "real" | "demo" | "skip";

/** The first steps, in the order the goal gives them (backend STEPS). */
export type ChecklistItemId =
  | "send_form"
  | "studio_theme"
  | "read_answers"
  | "identity"
  | "review_draft"
  | "open_guide"
  | "strategy"
  | "voice"
  | "tone_check"
  | "files"
  | "open_file"
  | "one_item"
  | "handover_copy"
  | "handed_off"
  | "invite"
  | "invite_studio"
  | "demo";

export type ChecklistItem = { id: ChecklistItemId; done: boolean };

export type ActiveOnboarding = {
  active: true;
  side: OnboardingSide;
  step: OnboardingStep;
  orgName: string;
  goal: string;
  teamSize: string;
  industry: string;
  heardFrom: string;
  firstMove: FirstMove | "";
  checklist: ChecklistItem[];
  checklistHidden: boolean;
  activatedAt: string | null;
  completedAt: string | null;
};

/** `welcome`: an invited person who hasn't seen their one welcome page. */
export type Onboarding = ActiveOnboarding | { active: false; welcome?: boolean };

export type OnboardingPatch = Partial<{
  step: OnboardingStep;
  orgName: string;
  goal: string;
  teamSize: string;
  industry: string;
  heardFrom: string;
  firstMove: FirstMove;
  checklistHidden: boolean;
}>;

export type { ProductEventName as OnboardingEvent } from "@/lib/api/product-events";
