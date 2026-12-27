import { api } from "@/lib/api/client";
import type { SceneKey } from "../copy";

export type Allowance = { limit: number | null; left: number | null; enforced: boolean; demo?: boolean };

/**
 * An AI scene around a mockup (apps/ai/mockup_scene.py). `image` is the
 * mockup as drawn here (a PNG data URL); the server paints around it and
 * pastes these pixels back, so the logo is never redrawn. Nothing is stored.
 */
export const makeScene = (brandId: string, body: { scene: SceneKey; image: string; primary?: string }) =>
  api<{ image: string; allowance: Allowance }>(`/brands/${encodeURIComponent(brandId)}/ai/mockup-scene/`, {
    method: "POST",
    body,
  });

/** What's left of the month's AI mockups, before the first scene (apps/ai/limits.py). */
export const getMockupAllowance = async (brandId: string): Promise<Allowance | null> => {
  const summary = await api<{ tools: Record<string, Allowance> }>(`/brands/${encodeURIComponent(brandId)}/ai-limits/`);
  const m = summary.tools.mockup;
  return m ? { limit: m.limit, left: m.left, enforced: m.enforced, demo: m.demo } : null;
};
