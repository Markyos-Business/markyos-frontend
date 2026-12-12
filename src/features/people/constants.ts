import type { TagTone } from "@/components/ui";
import type { AccountType } from "@/types";
import { accountCapabilities } from "@/lib/data/accountExperience";
import type { MemberRole } from "./types";

export const MEMBER_ROLES: MemberRole[] = ["editor", "viewer", "client"];

/**
 * The roles this account can give: a company has no client role (plan limits
 * v5.2; the server refuses it too). `current` keeps a client already on a
 * brand selectable, so their row still reads true.
 */
export function memberRolesFor(type: AccountType, current?: MemberRole): MemberRole[] {
  if (accountCapabilities(type).clientRole) return MEMBER_ROLES;
  return MEMBER_ROLES.filter((r) => r !== "client" || r === current);
}

export const ROLE_TONE: Record<MemberRole, TagTone> = {
  editor: "success",
  studio: "success",
  viewer: "neutral",
  client: "warning",
};

