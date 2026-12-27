"use client";

import Link from "next/link";
import { ActionsDropdown, ActivityFeed, Avatar, DashboardCard, useToast } from "@/components/ui";
import { formatRelative, initialsFor } from "@/lib/utils";
import type { OverviewCopy } from "../copy";
import type { ActivityEvent, ActivityType, OverviewData, Person, SharedLink } from "../types";


/** The client to talk to: a client on the team, or whoever the discovery form went to. */
export function ContactCard({ contact, copy }: { contact: NonNullable<OverviewData["contact"]>; copy: OverviewCopy }) {
  return (
    <DashboardCard title={copy.side.contact} as="h2" variant="plain">
      <div className="flex items-center gap-space-4">
        <Avatar initials={initialsFor(contact.name || contact.email)} size={36} />
        <div className="flex min-w-0 flex-col">
          {contact.name && <span dir="auto" className="bidi-auto truncate text-body font-semibold text-text">{contact.name}</span>}
          <a href={`mailto:${contact.email}`} dir="ltr" className="truncate text-caption text-accent-text">
            {contact.email}
          </a>
          {contact.source === "form" && <span className="text-caption text-text-muted">{copy.side.contactFromForm}</span>}
        </div>
      </div>
    </DashboardCard>
  );
}

/** Who is on the brand, by role, with the way to Team, where it changes (Stitch c1). */
export function PeopleCard({ people, title, copy, slug, canManage = false, discovery = false }: { people: Person[]; title: string; copy: OverviewCopy; slug: string; canManage?: boolean; /** Questionnaires are a builder's tool. */ discovery?: boolean }) {
  const link = "mk-linkbtn text-caption font-semibold text-text";
  return (
    <DashboardCard title={title} as="h2" variant="plain" actions={canManage ? <Link href={`/w/${slug}/team`} className={link}>{copy.side.manage}</Link> : undefined}>
      <ul className="-mt-space-3 flex flex-col divide-y divide-hairline">
        {people.map((p) => (
          <li key={`${p.email}-${p.role}`} className="flex items-center gap-space-3 py-space-3">
            <Avatar initials={initialsFor(p.name || p.email)} size={28} />
            <bdi className="min-w-0 flex-1 truncate text-body font-semibold text-text">{p.name || p.email}</bdi>
            <span className="shrink-0 text-caption font-semibold text-text-faint">{copy.side.role[p.role]}</span>
          </li>
        ))}
      </ul>
      {canManage && discovery && (
        <div className="flex items-center justify-between gap-space-3 border-t border-hairline pt-space-3 text-caption">
          <span className="text-text-faint">{copy.side.clientLink}</span>
          <Link href={`/w/${slug}/forms/new`} className={link}>{copy.side.newForm}</Link>
        </div>
      )}
    </DashboardCard>
  );
}

/** The brand's live share links. The one action, copying, is in each row's ⋯ menu. */
export function LinksCard({ links, copy, isAr }: { links: SharedLink[]; copy: OverviewCopy; isAr: boolean }) {
  const { showToast } = useToast();
  const url = (id: string) => `${window.location.origin}/s/${id}`;
  return (
    <DashboardCard title={copy.side.links} as="h2" variant="plain">
      <ul className="flex flex-col">
        {links.map((link) => {
          // A department link keeps its department's name; the whole strategy is named in the reader's language (older links stored "Full strategy" in English).
          const name = link.scope === "department" ? link.label || copy.side.linkScope.department : copy.side.linkScope[link.scope];
          return (
            <li key={link.id} className="flex min-h-ctl-lg items-center gap-space-4 shadow-rule-t first:shadow-none">
              <div className="flex min-w-0 flex-1 flex-col">
                <span dir="auto" className="bidi-auto truncate text-body text-text">{name}</span>
                <span className="text-caption text-text-muted">
                  {copy.side.linkScope[link.scope]}
                  {link.createdAt ? ` · ${formatRelative(link.createdAt, undefined, isAr ? "ar" : "en")}` : ""}
                </span>
              </div>
              <ActionsDropdown
                iconOnly
                size="sm"
                label={copy.side.linkActions(name)}
                items={[
                  {
                    label: copy.side.copyLink,
                    icon: "copy",
                    onSelect: () => {
                      void navigator.clipboard?.writeText(url(link.id)).then(() => showToast(copy.side.linkCopied));
                    },
                  },
                ]}
              />
            </li>
          );
        })}
      </ul>
    </DashboardCard>
  );
}

const ACTIVITY_ICON: Record<ActivityType, string> = {
  form_sent: "envelope",
  form_answered: "inbox",
  analysis_ready: "chart-line",
  draft_proposed: "file-alt",
  draft_accepted: "check",
  draft_rejected: "times",
  signoff_note: "thumbtack",
  signoff_resolved: "check-circle",
  approval_proposed: "user-check",
  approval_approved: "check",
  approval_rejected: "times",
  call_note: "phone",
  link_created: "link",
  link_revoked: "unlink",
  version_saved: "history",
  published: "globe",
  direction_chosen: "palette",
  handed_off: "share-square",
};

/** The last real events on the brand, newest first. */
export function ActivityCard({ events, copy, isAr }: { events: ActivityEvent[]; copy: OverviewCopy; isAr: boolean }) {
  return (
    <DashboardCard title={copy.side.activity} as="h2" variant="plain">
      <ActivityFeed
        items={events.map((e, i) => ({
          id: `${e.type}-${e.at}-${i}`,
          icon: ACTIVITY_ICON[e.type],
          tone: "neutral",
          title: copy.activity[e.type]({ title: e.title, by: e.by }),
          time: formatRelative(e.at, undefined, isAr ? "ar" : "en"),
          dateTime: new Date(e.at).toISOString(),
        }))}
      />
    </DashboardCard>
  );
}
