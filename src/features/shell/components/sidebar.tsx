"use client";

import { memo } from "react";
import { usePathname } from "next/navigation";
import { useApp } from "@/contexts/AppContext";
import type { AccountType, TeamRole, Workspace } from "@/types";
import { AppSidebar, type SidebarItem } from "@/components/ui";
import { brandInitials, brandMarkSources } from "@/lib/data/brandSetup";
import { isLive } from "@/lib/data/publication";
import { usePendingAiDrafts } from "../hooks/use-pending-ai-drafts";
import { AiCredit } from "./ai-credit";
import { BrandAvatarArt, BrandSwitcher } from "./brand-switcher";
import { SIDEBAR_RAILS } from "@/lib/sidebarRails";
import { roleOn } from "@/lib/data/access";
import { API_ENABLED } from "@/lib/api/client";
import { canOpenBrandPage, publishedGuidelineHref, SHOW_MOODBOARD } from "@/lib/data/brandNavigation";
import { accountCapabilities } from "@/lib/data/accountExperience";

type Item = { key: string; label: string; arLabel: string; icon: string; path: string; api?: boolean };

/*
 * In the order of the work (decided 2026-11-21): what's waiting, then the
 * three stages a brand goes through. A new feature joins the stage it belongs
 * to instead of adding a group: Mockups goes in Build and deliver; Initiatives,
 * Kit and Brand health go in Run. Studio and company brands share this order,
 * so help pages, onboarding and screenshots stay the same for both.
 */
const groups = [
  { key: "top", label: "Brand", arLabel: "البراند", heading: false, items: [
    { key: "overview", label: "Overview", arLabel: "نظرة عامة", icon: "home", path: "overview" },
    // One review queue for suggestions from every stage (brief, AI, imports, palettes), with its count.
    { key: "drafts", label: "Drafts", arLabel: "المسودات", icon: "drafts", path: "drafts" },
  ] },
  { key: "discover", label: "Discover and think", arLabel: "اكتشف وفكّر", heading: true, items: [
    // Holds Analysis as a tab (Questionnaire, Call notes, Analysis).
    { key: "discovery", label: "Discovery", arLabel: "الاكتشاف", icon: "quiz", path: "discovery", api: true },
    { key: "strategy", label: "Strategy", arLabel: "الاستراتيجية", icon: "strategy", path: "strategy" },
    // Hidden until the moodboard is part of the launch (SHOW_MOODBOARD).
    ...(SHOW_MOODBOARD ? [{ key: "moodboard", label: "Moodboard", arLabel: "لوحة الإلهام", icon: "image", path: "moodboard" }] : []),
  ] },
  { key: "build", label: "Build and deliver", arLabel: "ابنِ وسلّم", heading: true, items: [
    { key: "assets", label: "Assets", arLabel: "الأصول", icon: "folder", path: "assets" },
    // Holds the type sandbox as a tab beside Typography.
    { key: "visual-identity", label: "Visual identity", arLabel: "الهوية البصرية", icon: "palette", path: "visual-identity" },
    // Opens the editor; the dot and the arrow are the public site.
    { key: "builder", label: "Guideline site", arLabel: "موقع الدليل", icon: "web", path: "builder" },
    // Templates drawn from the approved logo, colours and fonts (phase 1).
    { key: "mockups", label: "Mockups", arLabel: "النماذج", icon: "devices", path: "mockups" },
  ] },
  { key: "run", label: "Run", arLabel: "شغّل", heading: true, items: [
    { key: "departments", label: "Departments", arLabel: "الأقسام", icon: "groups", path: "departments" },
    { key: "compliance", label: "Check and quality", arLabel: "الفحص والجودة", icon: "verified", path: "compliance" },
  ] },
] satisfies { key: string; label: string; arLabel: string; heading: boolean; items: Item[] }[];

/**
 * The brand's sidebar.
 *
 * Reads the few values it shows out of the brand and hands them to a memoized
 * component, because the brand is a new object after every edit: typing one
 * character in the overview used to re-render every link and icon here.
 */
export function Sidebar({ workspace }: { workspace: Workspace }) {
  const pathname = usePathname();
  const { uiLang, state } = useApp();
  const role = roleOn(workspace, state.session);
  const aiDrafts = usePendingAiDrafts(workspace.id, role !== null && role !== "client");
  return (
    <BrandSidebar
      pathname={pathname}
      isAr={uiLang(workspace) === "ar"}
      role={role}
      slug={workspace.slug}
      id={workspace.id}
      name={workspace.name}
      reviewHref={role === "client" ? publishedGuidelineHref(workspace) : null}
      logo={brandMarkSources(workspace, { symbolOnly: true })}
      plan={workspace.isDemo ? "demo" : workspace.billing.plan === "trial" ? "trial" : workspace.billing.plan === "free" ? "free" : "paid"}
      live={isLive(workspace)}
      // The same set the library lists: uploaded files plus the attached logo files.
      assetCount={workspace.assets.length + Object.values(workspace.logo).filter((slot) => slot?.phase === "attached").length}
      pendingDrafts={workspace.drafts.filter((draft) => draft.status === "pending").length + aiDrafts}
      ownerType={workspace.ownerAccountType}
      companyFree={workspace.companyFree}
    />
  );
}

type BrandSidebarProps = {
  pathname: string;
  isAr: boolean;
  role: TeamRole | null;
  slug: string;
  id: string;
  name: string;
  reviewHref: string | null;
  logo: { src: string; lightSrc?: string } | null;
  /** What the subtitle says: a trial reads as one, as in the brand switcher. */
  plan: "paid" | "trial" | "free" | "demo";
  live: boolean;
  assetCount: number;
  pendingDrafts: number;
  /** The brand owner's account type: a company brand has no Discovery. */
  ownerType?: AccountType;
  companyFree?: boolean;
};

/**
 * A company brand's one questionnaire, in Discovery's place: Leadership
 * alignment, on its questionnaires page (plan limits v5.2).
 */
const LEADERSHIP: Item = { key: "leadership", label: "Leadership alignment", arLabel: "توافق القيادة", icon: "users", path: "forms", api: true };

const BrandSidebar = memo(function BrandSidebar({ pathname, isAr, role, slug, id, name, reviewHref, logo, plan, live, assetCount, pendingDrafts, ownerType, companyFree }: BrandSidebarProps) {
  const builder = !ownerType || accountCapabilities(ownerType).discovery;
  const isClient = role === "client";
  const base = `/w/${slug}`;
  const toItem = (item: Item): SidebarItem => ({
    key: item.key, label: isAr ? item.arLabel : item.label, icon: item.icon, href: `${base}/${item.path}`,
    active: pathname === `${base}/${item.path}` || pathname.startsWith(`${base}/${item.path}/`) || (item.key === "discovery" && pathname.startsWith(`${base}/forms`)),
    badge: item.key === "assets" ? assetCount || undefined : item.key === "drafts" ? pendingDrafts || undefined : undefined,
    ...(item.key === "builder" && live && !isClient
      ? { status: { tone: "success" as const, label: isAr ? "منشور" : "Published" }, external: { href: `/v/${slug}`, label: isAr ? "فتح موقع الدليل" : "Open the guideline site" } }
      : {}),
  });
  const sections = groups.map(group => ({ key: group.key, label: isAr ? group.arLabel : group.label, hideHeading: !group.heading,
    items: group.items
      .map((item: Item) => (item.key === "discovery" && !builder ? LEADERSHIP : item))
      .filter((item: Item) => (!item.api || API_ENABLED) && canOpenBrandPage(role, `${base}/${item.path}`, slug, ownerType, companyFree)).map(toItem),
  })).filter(group => group.items.length > 0);
  // A reviewer's way to the published guideline sits with the work, not in the bottom bar.
  if (reviewHref) sections[0]?.items.push({ key: "review-guideline", label: isAr ? "مراجعة الدليل" : "Review guideline", icon: "eye", href: reviewHref });
  return <AppSidebar label={isClient ? (isAr ? "مراجعة البراند" : "Brand review") : (isAr ? "تنقل البراند" : "Brand")}
    title={name} titleHref={`${base}/overview`} storageKey={SIDEBAR_RAILS.studio} isAr={isAr}
    collapseLabels={isAr ? {collapse:"طيّ القائمة",expand:"توسيع القائمة"} : {collapse:"Collapse sidebar",expand:"Expand sidebar"}}
    rootProps={{"data-studio-nav":""}} sections={sections} headings
    avatar={logo ? <BrandAvatarArt sources={logo} fill /> : brandInitials(name)}
    subtitle={isClient ? (isAr ? "مراجعة" : "Review") : plan === "demo" ? (isAr ? "تجريبية" : "Demo") : plan === "paid" ? (isAr ? "خطة مدفوعة" : "Paid plan") : plan === "trial" ? (isAr ? "تجربة" : "Trial") : (isAr ? "خطة مجانية" : "Free plan")}
    switcher={<BrandSwitcher currentId={id} isAr={isAr} />}
    footerSlot={isClient && !reviewHref ? <p className="px-space-2 text-caption text-text-muted">{isAr ? "اطلب من مالك البراند رابط الدليل للمراجعة." : "Ask the brand owner for a guideline review link."}</p> : undefined}
    // Pinned to the bottom (Stitch shell). The account, help and notifications
    // live in the top bar, the one place on every page.
    footer={[
      toItem({key:"team",label:"Team",arLabel:"الفريق",icon:"users",path:"team"}),
      toItem({key:"settings",label:"Settings",arLabel:"الإعدادات",icon:"cog",path:"settings"}),
    ]}
    footerCard={API_ENABLED && !isClient && canOpenBrandPage(role, `${base}/settings`, slug, ownerType, companyFree) ? <AiCredit brandId={id} slug={slug} isAr={isAr} canManage={role === "owner" && plan !== "demo"} /> : undefined} />;
});
