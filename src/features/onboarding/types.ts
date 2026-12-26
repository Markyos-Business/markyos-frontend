/** Onboarding state from `/auth/me/onboarding/` (backend apps/accounts/onboarding.py). */

export type OnboardingSide = "studio" | "company";
export type OnboardingStep = "about" | "first" | "done";
export type FirstMove = "real" | "demo" | "skip";

export type ChecklistItemId =
  | "send_form"
  | "studio_theme"
  | "read_answers"
  | "brand_kit"
  | "invite"
  | "voice"
  | "tone_check"
  | "files"
  | "publish"
  | "invite_studio";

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

export type Onboarding = ActiveOnboarding | { active: false };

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

/** Events the app reports (spec 10.2); the server writes the rest. */
export type OnboardingEvent =
  | "first_move_chosen"
  | "demo_opened"
  | "brief_created"
  | "brief_shared"
  | "brief_answers_viewed"
  | "voice_source_chosen"
  | "voice_draft_generated"
  | "voice_accepted"
  | "tone_check_completed"
  | "language_switched"
  | "wizard_back";
