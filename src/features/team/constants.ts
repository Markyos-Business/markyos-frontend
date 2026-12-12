import { accountCapabilities } from "@/lib/data/accountExperience";
import type { TeamRole, Workspace } from "@/types";

export const PAGE_SECTION = {
  en: "Team",
  ar: "الفريق",
} as const;

export const ROLES: TeamRole[] = ["owner", "editor", "studio", "viewer", "client"];

/** A role as read: lower-case is how it is stored, not how it is said. */
export const ROLE_LABELS: Record<TeamRole, { en: string; ar: string }> = {
  owner: { en: "Owner", ar: "مالك" },
  editor: { en: "Editor", ar: "محرّر" },
  studio: { en: "Studio", ar: "استوديو" },
  viewer: { en: "Viewer", ar: "مشاهد" },
  client: { en: "Client", ar: "عميل" },
};

export const ROLE_TONE: Record<TeamRole, "accent" | "success" | "neutral" | "warning"> = {
  owner: "accent",
  editor: "success",
  studio: "success",
  viewer: "neutral",
  client: "warning",
};

/**
 * The roles this brand can give someone (not Owner, which moves by Make
 * owner). A company has no client but one studio; a builder the reverse.
 * `current` keeps the person's own role on offer, so their row reads true.
 */
export function rolesFor(ws: Pick<Workspace, "ownerAccountType" | "team">, current?: TeamRole): TeamRole[] {
  const can = accountCapabilities(ws.ownerAccountType ?? "studio");
  const hasStudio = ws.team.some((m) => m.role === "studio");
  return ROLES.filter((r) => {
    if (r === "owner") return false;
    if (r === current) return true;
    if (r === "client") return can.clientRole;
    if (r === "studio") return can.studioRole && !hasStudio;
    return true;
  });
}
