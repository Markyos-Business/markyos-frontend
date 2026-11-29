import { brandSetup } from "@/lib/data/brandSetup";
import type { TeamRole, Workspace } from "@/types";

export type NextSetup = { workspace: Workspace; done: number; total: number; step: ReturnType<typeof brandSetup>[number] };

/**
 * The brand to carry on setting up: the most recently edited one the person
 * can work on that still has a setup step left, with that step. Null when
 * every brand they work on is set up (or they have none).
 */
export function nextSetup(brands: { workspace: Workspace; role?: TeamRole | null }[]): NextSetup | null {
  const workable = brands
    .filter(({ role }) => role !== "client" && role !== "viewer")
    .map(({ workspace }) => workspace)
    .sort((a, b) => b.updatedAt - a.updatedAt);
  for (const workspace of workable) {
    const steps = brandSetup(workspace);
    const step = steps.find((s) => !s.done);
    if (step) return { workspace, done: steps.filter((s) => s.done).length, total: steps.length, step };
  }
  return null;
}
