import type { AccountType, TeamRole, Workspace } from "@/types";
import { accountCapabilities } from "./accountExperience";

/** Discovery/call notes and analysis follow the backend's CAN_READ roles. */
const INTERNAL_BRAND_SECTIONS = new Set(["discovery", "forms", "analysis", "brief"]);

/**
 * A company brand has no Discovery: its questionnaires page (`forms`) stays,
 * for Leadership alignment, but the Discovery page, call notes and the
 * analysis don't (plan limits v5.2).
 */
const BUILDER_SECTIONS = new Set(["discovery", "analysis", "brief"]);
/** Pages a Company Free brand doesn't have (a plan or the trial brings them). */
const PAID_SECTIONS = new Set(["moodboard", "nabeeh"]);

/**
 * The moodboard isn't part of the launch: hidden for every account until it
 * is (owner's call, 13 Dec 2026, before the 21 Dec private beta). Boards stay
 * stored; set NEXT_PUBLIC_MOODBOARD="1" to show it again.
 */
export const SHOW_MOODBOARD = process.env.NEXT_PUBLIC_MOODBOARD === "1";

/** Shared by the sidebar and workspace shell, including nested and old URLs. */
export function canOpenBrandPage(role: TeamRole | null, pathname: string, slug: string, ownerType?: AccountType, companyFree = false) {
  if (!role) return false;
  const base = `/w/${slug}`;
  if (pathname !== base && !pathname.startsWith(`${base}/`)) return false;
  const section = pathname.slice(base.length).split("/")[1] ?? "";
  if (ownerType && !accountCapabilities(ownerType).discovery && BUILDER_SECTIONS.has(section)) return false;
  if (companyFree && PAID_SECTIONS.has(section)) return false;
  return role !== "client" || !INTERNAL_BRAND_SECTIONS.has(section);
}

/**
 * The client's link to the published site, only while the server says the
 * link serves it (`live`: a paid plan, or the account's free site since
 * 25 Nov 2026). Without the server's word (the offline demo, an older
 * server) a paid plan is still the rule. Passwords remain enforced by the viewer.
 */
export function publishedGuidelineHref(workspace: Workspace): string | null {
  const live = workspace.live ?? workspace.billing.plan !== "free";
  return workspace.published && live ? `/v/${workspace.slug}` : null;
}
