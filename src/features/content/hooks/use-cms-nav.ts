"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { KINDS } from "../copy";
import { useContentLang } from "./use-content-lang";
import { useContentMe } from "./use-content-me";

export const CMS_HOME = "/admin/cms";

type NavTab = { key: string; label: string; href: string; active: boolean };
type NavItem = NavTab & { icon: string; tabs: NavTab[] };
export type CmsNavSection = { key: string; label: string; items: NavItem[] };

/**
 * The CMS part of the admin sidebar, for this person: one group of five rows
 * (Stitch f1), each opening a page whose screens are tabs across its top.
 *
 * Rows and tabs list only what the server lets them open: the content kinds
 * in their sections, the library, and (content admins only) the website's
 * inbox, redirects, traffic and people. `role` is null for someone with no
 * content access.
 */
export function useCmsNav(): { loading: boolean; role: string | null; sections: CmsNavSection[] } {
  const pathname = usePathname();
  const params = useSearchParams();
  const { lang, c } = useContentLang();
  const me = useContentMe();
  const data = me.data;
  if (me.loading || !data?.role) return { loading: me.loading, role: null, sections: [] };

  const kind = params.get("kind");
  const onList = pathname === CMS_HOME;
  const page = (key: string, label: string): NavTab => {
    const href = `${CMS_HOME}/${key}`;
    return { key, label, href, active: pathname === href || pathname.startsWith(`${href}/`) };
  };
  /** A row: it opens its first tab, and stays lit on any of them. */
  const row = (key: string, label: string, icon: string, tabs: NavTab[]): NavItem[] =>
    tabs.length ? [{ key, label, icon, href: tabs[0].href, active: tabs.some((t) => t.active), tabs }] : [];
  const help = data.sections.includes("help");

  const items = [
    ...row("all", c.allContent, "edit-document", [
      // An open article keeps "All" lit: that is where it lives.
      { key: "all", label: c.nav.all, href: CMS_HOME, active: (onList && !kind) || pathname.startsWith(`${CMS_HOME}/articles/`) },
      ...KINDS.filter((k) => data.sections.includes(k.kind)).map((k) => ({
        key: k.kind,
        label: k.label[lang],
        href: `${CMS_HOME}?kind=${k.kind}`,
        active: onList && kind === k.kind,
      })),
    ]),
    // The Help Center's own screens, for anyone with the help section (HC-EPIC-001).
    ...row("help", c.nav.helpCenter, "question-circle", help ? [
      { key: "help-articles", label: c.nav.helpArticles, href: `${CMS_HOME}/help`, active: pathname === `${CMS_HOME}/help` || pathname.startsWith(`${CMS_HOME}/help/articles/`) },
      page("help/categories", c.nav.helpCategories),
      page("help/feedback", c.nav.helpFeedback),
    ] : []),
    ...row("analytics", c.nav.analytics, "analytics", [
      ...(data.canPublish ? [page("traffic", c.nav.traffic)] : []),
      ...(help ? [page("help/analytics", c.nav.helpAnalytics)] : []),
    ]),
    ...row("media", c.nav.mediaLibrary, "perm-media", [page("media", c.nav.media)]),
    // Content admins only past the first; the server refuses the rest anyway.
    ...row("settings", c.nav.cmsManage, "manage-accounts", [
      page("taxonomy", c.nav.taxonomy),
      ...(data.canPublish ? [page("signups", c.nav.signups), page("messages", c.nav.messages), page("redirects", c.nav.redirects), page("people", c.nav.people)] : []),
    ]),
  ];
  return { loading: false, role: data.role, sections: [{ key: "cms", label: c.nav.cms, items }] };
}
