"use client";

import { useMemo, useState } from "react";
import { useApp, useCurrentAccount } from "@/contexts/AppContext";
import { useRequest } from "@/hooks/useRequest";
import { API_ENABLED } from "@/lib/api/client";
import { useStudioPage } from "@/contexts/pageGuards";
import { waitingMembers } from "../api/people.api";
import type { MemberRole, Person } from "../types";
import { aggregatePeople, filterPeople } from "../utils/aggregate-people";

/**
 * The People page: everyone on the brands you own, searchable, with the
 * person whose access sheet is open. Every change goes through the brand's
 * own team, so saving, invite emails and the server's rules stay in one path.
 */
export function usePeoplePage() {
  const { ready, isAr } = useStudioPage("/people");
  const { myWorkspaces } = useApp();
  const account = useCurrentAccount();
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<MemberRole | "">("");
  const [searchKey, setSearchKey] = useState(0);
  const [openEmail, setOpenEmail] = useState<string | null>(null);

  const owned = useMemo(
    () => (account ? myWorkspaces.filter((w) => !w.isDemo && w.ownerAccountId === account.id) : []),
    [myWorkspaces, account]
  );
  const people = useMemo(
    () => (account ? aggregatePeople(owned, account.id, account.email) : []),
    [owned, account]
  );
  // Asked again when the list of people changes: someone invited just now is waiting.
  const waiting = useRequest(() => (API_ENABLED && people.length > 0 ? waitingMembers() : Promise.resolve(null)), people.map((p) => p.email).join());
  const shown = useMemo(() => filterPeople(people, query, role), [people, query, role]);
  const filtered = query.trim() !== "" || role !== "";

  // By email, so the sheet follows the person as their brands change.
  const open: Person | null = people.find((p) => p.email === openEmail) ?? null;

  return {
    ready: ready && !!account,
    isAr,
    owned,
    people,
    shown,
    query,
    setQuery,
    role,
    setRole,
    /** How many people hold `r` on some brand. */
    countOf: (r: MemberRole) => filterPeople(people, "", r).length,
    /** Who hasn't taken up their invitation; null while it isn't known. */
    waiting: waiting.data,
    filtered,
    searchKey,
    clearFilters: () => {
      setQuery("");
      setRole("");
      setSearchKey((k) => k + 1);
    },
    open,
    openPerson: (p: Person) => setOpenEmail(p.email),
    closePerson: () => setOpenEmail(null),
  };
}

export type PeoplePage = ReturnType<typeof usePeoplePage>;
