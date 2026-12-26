import { api, API_ENABLED } from "@/lib/api/client";

/** Funnel events the app reports (onboarding spec 10.2); the server writes the rest. */
export type ProductEventName =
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

/**
 * Report a funnel event. Fire and forget: a lost event must never block or
 * break what the person is doing. Lives in lib so any feature can report one.
 */
export function trackProductEvent(name: ProductEventName, props: Record<string, unknown> = {}, workspaceId = ""): void {
  if (!API_ENABLED) return;
  void api<void>("/auth/me/onboarding/events/", { method: "POST", body: { name, props, workspaceId } }).catch(() => {});
}
