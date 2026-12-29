"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp, useCurrentAccount } from "@/contexts/AppContext";
import { ACCOUNT_TYPES, accountTypeOf } from "@/constants/accountTypes";
import { useFreeBrandGate, useLimits } from "@/features/billing";
import { isReviewerOnly, roleOn } from "@/lib/data/access";
import { useInterfaceLang } from "@/contexts/useInterfaceLang";
import type { BrandSort } from "../../constants";
import { brandsCopyFor } from "../../copy";

/** The brands gallery: the signed-in account's brands, searched and sorted, and its brand limit. */
export function useBrandsPage() {
  const { state, hydrated, myWorkspaces } = useApp();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [only, setOnly] = useState<"owned" | "shared" | null>(null);
  const [sort, setSort] = useState<BrandSort>("updated");
  const { lang } = useInterfaceLang();
  const account = useCurrentAccount();
  const c = brandsCopyFor(accountTypeOf(account), lang);
  const limits = useLimits(account);
  const gate = useFreeBrandGate();

  useEffect(() => {
    if (hydrated && !state.session) router.replace("/login");
  }, [hydrated, state.session, router]);

  // `myWorkspaces`, not every workspace in the browser. Two people can hold
  // accounts here and neither should see the other's brands.
  const workspaces = useMemo(() => {
    const filtered = myWorkspaces.filter((w) => w.name.toLowerCase().includes(query.trim().toLowerCase()));
    return [...filtered].sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name) : b.updatedAt - a.updatedAt));
  }, [myWorkspaces, query, sort]);

  // The account type names what a brand is here ("client brands" for a
  // studio, "your brand" for a company) and how many this account may own.
  const type = ACCOUNT_TYPES[accountTypeOf(account)];
  const brandLimit = limits.type.brands;
  const mine = myWorkspaces.filter((w) => !w.isDemo && w.ownerAccountId === state.session?.accountId);
  const owned = mine.length;
  const atLimit = brandLimit !== null && owned >= brandLimit;

  const home = lang === "ar" ? type.arHome : type.home;
  const limitNote = c.limitNote(lang === "ar" ? type.arLabel : type.label, brandLimit, brandLimit === 1 ? home.noun : home.nounPlural);

  if (!hydrated || !state.session) return null;
  const roles = workspaces.map((ws) => ({ workspace: ws, role: roleOn(ws, state.session) }));
  const shared = myWorkspaces.filter((w) => roleOn(w, state.session) !== "owner").length;
  // The pills go with the last shared brand, so what they had picked goes too.
  const filter = shared > 0 ? only : null;
  const brands = roles.filter(({ role }) => !filter || (role === "owner") === (filter === "owned"));
  // A client reviewer's home is what was shared with them, nothing to create.
  const reviewer = isReviewerOnly(myWorkspaces, state.session);

  return {
    header: { query, onQuery: setQuery, c },
    view: {
      title: reviewer ? (lang === "ar" ? "البراندات المشاركة معك" : "Brands shared with you") : c.title,
      description: reviewer
        ? lang === "ar" ? "افتح براندًا لمراجعة دليله." : "Open a brand to review its guideline."
        : c.subtitle,
      reviewer,
      sort,
      c,
      lang,
      onSort: setSort,
      onNew: () => {
        // The account type's limit says so on /brands/new; the Free rule
        // asks to subscribe a brand first (billing epic).
        if (atLimit) return router.push("/brands/new");
        gate(() => router.push("/brands/new"));
      },
      brands,
      counts: { owned, shared },
      only: filter,
      onOnly: setOnly,
      allBrands: myWorkspaces.map((ws) => ({ workspace: ws, role: roleOn(ws, state.session) })),
      onClearSearch: query.trim() && brands.length === 0 ? () => { setQuery(""); setOnly(null); } : null,
      empty: !reviewer && !atLimit && myWorkspaces.length === 0,
      atLimit,
      limitNote,
    },
  };
}
