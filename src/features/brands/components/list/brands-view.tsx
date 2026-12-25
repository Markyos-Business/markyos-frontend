"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { SortControl } from "@/components/ui";
import { Button, DashboardHeader, DashboardProvider, Icon, Stagger } from "@/components/ui";
import type { Workspace } from "@/types";
import type { BrandSort } from "../../constants";
import type { BRANDS_COPY } from "../../copy";
import type { Lang } from "@/types/lang";
import { WorkspaceCard } from "./workspace-card";
import { nextSetup } from "../../utils/next-setup";
import { isShared } from "@/lib/data/publication";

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
  /** A client reviewer: no create actions, no studio legend. */
  reviewer?: boolean;
  /** The search field, beside the sort in the toolbar (Stitch b1). */
  search?: ReactNode;
  /** The next-step card (or welcome), under the title as in Stitch b1. */
  welcome?: ReactNode;
};

/** The brands as cards, the way to make a new one (or the limit that stops it), and the Shared legend. */
export function BrandsView({ title, description, sort, onSort, onNew, brands, atLimit, limitNote, c, lang, reviewer = false, search, welcome }: BrandsViewProps) {
  const next = reviewer ? null : nextSetup(brands);
  const isAr = lang === "ar";
  return (
    <DashboardProvider lang={lang}><div className="flex-1 px-space-6 pt-space-8 sm:px-space-10 pb-space-10 flex flex-col gap-5 max-w-[1240px] w-full mx-auto">
      <DashboardHeader
        title={title}
        subtitle={description}
        // While a brand is half set up, its next step is the primary button in
        // the next-step card below it (BrandsWelcome); "New brand" is the tile in
        // the grid. Once every brand is set up, making a brand is the main
        // action here again. At the account's limit it still opens /brands/new, which says why.
        primaryAction={reviewer || next ? undefined : (
          <Button variant="primary" icon={<Icon name="plus" size={18} />} onClick={onNew}>
            {c.newWorkspace}
          </Button>
        )}
      />
      {welcome}
      {/* Search and sort on one row above the cards (Stitch b1). */}
      <div className="flex flex-wrap items-center justify-end gap-ctl-row">
        {search}
        <SortControl label={isAr ? "ترتيب العلامات" : "Sort brands"} value={sort === "updated" ? "" : sort} defaultLabel={c.lastEdited}
          options={[{value:"name",label:c.nameAz}]} onChange={value => onSort(value === "name" ? "name" : "updated")} />
      </div>

      {/* The four count tiles that sat here repeated each other and the line
          under the title, and pushed the brands below the fold on a phone. */}

      <Stagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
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
            <Link href="/account?tab=billing" className="text-body font-medium text-accent-text">{c.reviewPlans}</Link>
          </div>
        ) : (
          // A button through `onNew`, not a link: it is the way to a new brand
          // while "Continue setup" is the primary, so it runs the same plan check.
          <button /* button-audit-ignore: the grid's new-brand tile, card-shaped like its neighbours */
            type="button"
            onClick={onNew}
            className="mk-card rounded-card min-h-44 flex cursor-pointer flex-col items-center justify-center gap-space-3 border border-dashed border-hairline text-text-muted"
          >
            <span className="grid size-11 place-items-center rounded-full bg-surface-2 text-text"><Icon name="plus" size={24} /></span>
            <span className="text-body font-semibold text-text">{c.newWorkspace}</span>
          </button>
        )}
      </Stagger>

      {/* The one fact on this screen with a consequence outside the studio,
          and the legend for a badge that is otherwise left to be inferred. */}
      {/* Only while a card carries the tag it explains. */}
      {!reviewer && brands.some(({ workspace }) => isShared(workspace)) && (
        <div className="mt-auto text-caption text-text-faint">
          {c.sharedLegendBefore} <span className="text-success">{c.shared}</span> {c.sharedLegendAfter}
        </div>
      )}
    </div></DashboardProvider>
  );
}
