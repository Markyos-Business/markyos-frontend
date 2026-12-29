import { api, API_ENABLED } from "@/lib/api/client";

/** Funnel events the app reports (onboarding spec 10.2); the server writes the rest. */
export type ProductEventName =
  | "first_move_chosen"
  | "demo_opened"
  | "brief_created"
  | "brief_shared"
  | "brief_answers_viewed"
  | "strategy_source_chosen"
  | "strategy_started"
  | "voice_source_chosen"
  | "voice_draft_generated"
  | "voice_accepted"
  | "tone_check_completed"
  | "language_switched"
  | "wizard_back"
  | "identity_previewed"
  | "guide_opened"
  | "file_opened"
  | "handover_copied"
  | "welcome_seen";

/**
 * Report a funnel event. Fire and forget: a lost event must never block or
 * break what the person is doing, so it never rejects. Lives in lib so any feature can report one.
 */
export function trackProductEvent(name: ProductEventName, props: Record<string, unknown> = {}, workspaceId = ""): Promise<void> {
  if (!API_ENABLED) return Promise.resolve();
  return api<void>("/auth/me/onboarding/events/", { method: "POST", body: { name, props, workspaceId } }).catch(() => {});
}
