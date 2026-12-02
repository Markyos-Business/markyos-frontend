import { api } from "@/lib/api/client";
import type { SceneKey } from "../copy";

export type Allowance = { limit: number | null; left: number | null; enforced: boolean };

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
