"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { SortControl } from "@/components/ui";
import { Button, DashboardHeader, DashboardProvider, EmptyState, Icon, Stagger } from "@/components/ui";
import type { Workspace } from "@/types";
import type { BrandSort } from "../../constants";
import type { BRANDS_COPY } from "../../copy";
import type { Lang } from "@/types/lang";
import { WorkspaceCard } from "./workspace-card";
import { nextSetup } from "../../utils/next-setup";

type BrandsViewProps = {
  title: string;
  description: string;
  sort: BrandSort;
  onSort: (sort: BrandSort) => void;
  onNew: () => void;
  brands: { workspace: Workspace; role: Parameters<typeof WorkspaceCard>[0]["role"] }[];
  atLimit: boolean;
  limitNote: string;
  c: (typeof BRANDS_COPY)["en"];
  lang: Lang;
  /** Your own brands and the ones shared with you: how many, and which are shown (null: all). */
  counts: { owned: number; shared: number };
  only: "owned" | "shared" | null;
  onOnly: (only: "owned" | "shared" | null) => void;
  /** A client reviewer: no create actions, no studio legend. */
  reviewer?: boolean;
  /** The search field, beside the sort in the toolbar (Stitch b1). */
  search?: ReactNode;
  /** Nothing matches the search: the way to clear it. Null while the search is empty or finds something. */
  onClearSearch?: (() => void) | null;
  /** No brands of their own or shared yet: the first-brand card stands in for the list. */
  empty?: boolean;
  /** Every brand, whatever the search shows: the next step doesn't change while someone types. */
  allBrands: BrandsViewProps["brands"];
  /** The next-step card (or welcome), under the title as in Stitch b1. */
  welcome?: ReactNode;
};

/** The brands as cards, the way to make a new one (or the limit that stops it), and the Shared legend. */
export function BrandsView({ title, description, sort, onSort, onNew, brands, atLimit, limitNote, c, lang, counts, only, onOnly, reviewer = false, search, welcome, onClearSearch = null, empty = false, allBrands }: BrandsViewProps) {
  const next = reviewer ? null : nextSetup(allBrands);
  const isAr = lang === "ar";
  return (
    <DashboardProvider lang={lang}><div className="flex-1 px-space-6 py-space-10 sm:px-space-8 flex flex-col gap-space-10 max-w-6xl w-full mx-auto">
      <DashboardHeader
        title={title}
        subtitle={description}
        // While a brand is half set up, its next step is the primary button in
        // the next-step card below it (BrandsWelcome); "New brand" is the tile in
        // the grid. Once every brand is set up, making a brand is the main
        // action here again. At the account's limit it still opens /brands/new, which says why.
        primaryAction={reviewer || next || empty ? undefined : (
          <Button variant="primary" icon={<Icon name="plus" size={16} />} onClick={onNew}>
            {c.newWorkspace}
          </Button>
        )}
      />
      {!empty && welcome}
      {/* Search and sort on one row above the cards (Stitch b1). */}
      {!empty && <div className="flex flex-wrap items-center justify-between gap-space-6">
        <div className="flex flex-wrap items-center gap-space-3">
          {!reviewer && counts.shared > 0 && (["owned", "shared"] as const).map((which) => (
            <button /* button-audit-ignore: a filter pill, drawn as the comp's (Stitch b1) */
              key={which}
              type="button"
              aria-pressed={only === which}
              onClick={() => onOnly(only === which ? null : which)}
              className={`mk-tap mk-shaped flex h-ctl-sm cursor-pointer items-center rounded-full border bg-surface-0 px-space-6 text-body font-semibold tabular-nums ${only === which ? "border-accent text-text" : which === "owned" && !only ? "border-hairline text-text" : "border-hairline text-text-muted"}`}
            >
              {which === "owned" ? c.owned(counts.owned) : c.sharedWithMe(counts.shared)}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-space-3 max-sm:w-full">
        {search}
        <SortControl hideLabel label={isAr ? "ترتيب البراندات" : "Sort brands"} value={sort === "updated" ? "" : sort} defaultLabel={c.lastEdited}
          options={[{value:"name",label:c.nameAz}]} onChange={value => onSort(value === "name" ? "name" : "updated")} />
        </div>
      </div>}

      {/* The four count tiles that sat here repeated each other and the line
          under the title, and pushed the brands below the fold on a phone. */}

      {empty ? (
        <EmptyState
          size="lg"
          titleAs="h2"
          icon="brand-awareness"
          title={c.firstTitle}
          description={c.firstLine}
          action={<Button variant="primary" size="lg" icon={<Icon name="plus" size={16} />} onClick={onNew}>{c.newWorkspace}</Button>}
        />
      ) : onClearSearch ? (
        <EmptyState size="lg" titleAs="h2" icon="search-off" title={c.noMatchTitle} description={c.noMatchLine} action={<Button variant="secondary" onClick={onClearSearch}>{c.clearSearch}</Button>} />
      ) : <Stagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-space-8">
        {brands.map(({ workspace, role }) => (
          // A grid of its own, so the card still fills the cell.
          <div key={workspace.id} className="grid">
            <WorkspaceCard workspace={workspace} role={role} c={c} lang={lang} />
          </div>
        ))}
        {reviewer ? null : atLimit ? (
          // Said where the "new" tile would be, so the limit is found
          // before anyone goes looking for a way round it.
          // A plain note, not an action tile: a solid muted edge, the limit in
          // one line and one link to the plans.
          <div className="rounded-card min-h-54 flex flex-col items-center justify-center gap-space-3 shadow-edge px-space-10 text-center text-text-muted">
            <Icon name="lock" size={22} />
            <span className="text-body">{limitNote}</span>
            <Link href="/account?tab=billing" className="text-body font-semibold text-accent-text">{c.reviewPlans}</Link>
          </div>
        ) : (
          // A button through `onNew`, not a link: it is the way to a new brand
          // while "Continue setup" is the primary, so it runs the same plan check.
          <button /* button-audit-ignore: the grid's new-brand tile, card-shaped like its neighbours */
            type="button"
            onClick={onNew}
            className="mk-card rounded-card min-h-44 flex cursor-pointer flex-col items-center justify-center gap-space-3 border-2 border-dashed border-hairline p-space-8 text-center text-text-muted"
          >
            <span className="grid size-11 place-items-center rounded-full bg-canvas text-text"><Icon name="plus" size={22} /></span>
            <span className="text-h5 font-semibold text-text">{c.newWorkspace}</span>
            <span className="text-body">{c.newWorkspaceLine}</span>
          </button>
        )}
      </Stagger>}
    </div></DashboardProvider>
  );
}
