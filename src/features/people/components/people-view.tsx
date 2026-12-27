"use client";

import { Button, Icon, PageHeader, SearchField, TabPanel, Tabs, useTabIds } from "@/components/ui";
import { MEMBER_ROLES } from "../constants";
import { useInvitePeople } from "../hooks/invite/use-invite-people";
import { usePeopleLang } from "../hooks/use-people-lang";
import type { PeoplePage } from "../hooks/use-people-page";
import { useRemoveEverywhere } from "../hooks/person/use-person-access";
import type { MemberRole } from "../types";
import { InvitePeopleDialog } from "./invite/invite-people-dialog";
import { PeopleTable } from "./list/people-table";
import { PersonSheet } from "./person/person-sheet";

/** Everyone on the brands you own: their roles brand by brand, and inviting more. */
export function PeopleView({ page }: { page: PeoplePage }) {
  const { c } = usePeopleLang();
  const tabIds = useTabIds();
  const invite = useInvitePeople(page.owned);
  const removeEverywhere = useRemoveEverywhere();

  return (
    <>
      <PageHeader
        title={c.title}
        description={c.description}
        actions={
          page.owned.length > 0 && (
            <Button variant="primary" wide icon={<Icon name="user-plus" size={16} />} onClick={() => invite.start()}>
              {c.invite}
            </Button>
          )
        }
      />

      {page.people.length > 0 && (
        <div role="search" aria-label={c.searchLabel} className="flex flex-wrap items-center justify-between gap-space-6">
          {/* Each role with its count, as pills (Stitch b4). */}
          <Tabs
            {...tabIds}
            variant="pill"
            label={c.role}
            tabs={[{ key: "all", label: `${c.allRoles} (${page.people.length})` }, ...MEMBER_ROLES.map((r) => ({ key: r as string, label: `${c.roles[r]} (${page.countOf(r)})` }))]}
            active={page.role || "all"}
            onChange={(key) => page.setRole(key === "all" ? "" : (key as MemberRole))}
          />
          <div className="w-full sm:w-64">
            <SearchField
              key={page.searchKey}
              label={c.searchLabel}
              placeholder={c.search}
              value={page.query}
              onChange={(e) => page.setQuery(e.target.value)}
              shortcut
              fullWidth
            />
          </div>
        </div>
      )}

      <TabPanel id={tabIds.panelId} tabsId={tabIds.id} active={page.role || "all"}>
      <PeopleTable page={page} onInvite={() => invite.start()} onRemoveEverywhere={removeEverywhere} />
      </TabPanel>

      <InvitePeopleDialog invite={invite} owned={page.owned} />
      {page.open && <PersonSheet key={page.open.email} person={page.open} onClose={page.closePerson} />}
    </>
  );
}
