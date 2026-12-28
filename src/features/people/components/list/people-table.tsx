"use client";

import { Avatar, Badge, Button, DataTable, EmptyState, Icon, Tag } from "@/components/ui";
import type { ActionItem, DataColumn } from "@/components/ui";
import { initialsFor } from "@/lib/utils";
import { ROLE_TONE } from "../../constants";
import { usePeopleLang } from "../../hooks/use-people-lang";
import type { PeoplePage } from "../../hooks/use-people-page";
import type { Person } from "../../types";

type PeopleTableProps = {
  page: PeoplePage;
  onInvite: () => void;
  onRemoveEverywhere: (person: Person) => void;
};

/** Everyone on your brands: who they are, and their role on each brand. */
export function PeopleTable({ page, onInvite, onRemoveEverywhere }: PeopleTableProps) {
  const { c } = usePeopleLang();
  const t = c.table;

  const columns: DataColumn<Person>[] = [
    {
      key: "person",
      header: t.person,
      width: 320,
      sortValue: (p) => p.name,
      cell: (p) => (
        <div className="flex min-w-0 items-center gap-space-4">
          <Avatar initials={initialsFor(p.name)} size={36} />
          <div className="min-w-0">
            <div dir="auto" className="truncate font-semibold text-text">
              {p.name}
            </div>
            <div dir="ltr" className="truncate text-start font-mono text-caption text-text-faint">
              {p.email}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "brands",
      header: t.brands,
      // The chips already show how many brands; sorting puts the busiest first.
      sortValue: (p) => p.brands.length,
      // A row of brand chips: wrapped on a phone, not cut to "Nadeen Studio · C".
      mobileWide: true,
      cell: (p) => (
        <div className="flex flex-wrap gap-1.5">
          {p.brands.map((b) => (
            <Tag key={b.workspaceId} tone={ROLE_TONE[b.role]}>
              <span dir="auto">{b.brandName}</span> · {c.roles[b.role]}
            </Tag>
          ))}
        </div>
      ),
    },
    // Only once the server has said who is waiting: never guessed.
    ...(page.waiting
      ? [{
          key: "status",
          header: t.status,
          width: 180,
          sortValue: (p: Person) => (page.waiting?.includes(p.email.toLowerCase()) ? 1 : 0),
          cell: (p: Person) => (page.waiting?.includes(p.email.toLowerCase()) ? <Badge tone="warning">{t.waiting}</Badge> : <Badge tone="success">{t.active}</Badge>),
        }]
      : []),
  ];

  const rowActions = (p: Person): ActionItem[] => [
    { label: c.actions.manage, icon: "user-shield", onSelect: () => page.openPerson(p) },
    { label: c.actions.removeAll, icon: "user-slash", tone: "danger", onSelect: () => onRemoveEverywhere(p) },
  ];

  const empty =
    page.owned.length === 0 ? (
      <EmptyState icon="swatchbook" title={c.empty.noBrandsTitle} description={c.empty.noBrandsBody} />
    ) : page.filtered ? (
      <EmptyState
        icon="search"
        title={c.empty.noMatchTitle(page.query.trim())}
        description={c.empty.noMatchBody}
        action={
          <Button variant="secondary" size="sm" onClick={page.clearFilters}>
            {c.empty.clear}
          </Button>
        }
      />
    ) : (
      <EmptyState
        icon="users"
        title={c.empty.noPeopleTitle}
        description={c.empty.noPeopleBody}
        action={
          <Button variant="primary" size="sm" icon={<Icon name="user-plus" size={16} />} onClick={onInvite}>
            {c.invite}
          </Button>
        }
      />
    );

  return (
    <DataTable
      label={t.label}
      itemLabel={t.itemLabel}
      columns={columns}
      rows={page.shown}
      getRowId={(p) => p.email}
      getRowLabel={(p) => p.name}
      empty={empty}
      onRowClick={page.openPerson}
      rowActions={rowActions}
      pageSizes={[20, 50, 100]}
      stickyHeader={false}
    />
  );
}
