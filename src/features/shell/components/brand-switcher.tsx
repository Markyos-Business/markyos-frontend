"use client";

import Link from "next/link";
import { BrandMark, Icon, Popover, useTheme } from "@/components/ui";
import { useApp } from "@/contexts/AppContext";
import { brandInitials, brandMarkSources } from "@/lib/data/brandSetup";
import type { Workspace } from "@/types";

/**
 * A brand's logo artwork for an avatar tile in the app's chrome. Through the
 * kit's `BrandMark` with `plate`, so a dark logo on the dark sidebar gets its
 * light version or a plate instead of vanishing into the tile.
 */
export function BrandAvatarArt({ sources, fill = false }: { sources: { src: string; lightSrc?: string }; /** Edge to edge, for the sidebar's 24px tile. */ fill?: boolean }) {
  const { resolved } = useTheme();
  return <BrandMark src={sources.src} lightSrc={sources.lightSrc} alt="" onDark={resolved === "dark"} plate className={`size-full object-contain ${fill ? "" : "p-1"}`} fallbackSize={16} />;
}

/** A brand's mark at avatar size: its logo, else one letter. */
function BrandAvatar({ ws, size }: { ws: Workspace; size: "sm" | "md" }) {
  const logo = brandMarkSources(ws, { symbolOnly: true });
  return (
    <span className={`grid shrink-0 place-items-center overflow-hidden rounded-lg bg-surface-2 text-body font-semibold text-text ${size === "md" ? "size-9" : "size-8"}`}>
      {logo ? <BrandAvatarArt sources={logo} /> : brandInitials(ws.name)}
    </span>
  );
}

/**
 * Quick navigation between brands, from the sidebar header: every brand this
 * person can open, the current one ticked, then all brands and a new one.
 * Opening a brand lands on its overview.
 */
export function BrandSwitcher({ currentId, isAr }: { currentId: string; isAr: boolean }) {
  const { myWorkspaces } = useApp();
  const plan = (ws: Workspace) => (ws.isDemo ? (isAr ? "تجريبية" : "Demo") : ws.billing.plan === "trial" ? (isAr ? "تجربة" : "Trial") : ws.billing.plan === "free" ? (isAr ? "خطة مجانية" : "Free plan") : isAr ? "خطة مدفوعة" : "Paid plan");
  const label = isAr ? "التبديل بين العلامات" : "Switch brand";
  return (
    <Popover label={label} width={280} align="start" look={{ variant: "ghost", size: "xs", iconOnly: true }} button={<Icon name="sort" size={16} />}>
      {(close) => (
        <div dir={isAr ? "rtl" : "ltr"} className="flex flex-col py-space-2">
          <div className="flex max-h-80 flex-col overflow-y-auto">
            {myWorkspaces.map((ws) => {
              const current = ws.id === currentId;
              return (
                <Link
                  key={ws.id}
                  href={`/w/${ws.slug}/overview`}
                  onClick={close}
                  aria-current={current ? "page" : undefined}
                  className="mk-nav-item flex items-center gap-space-4 px-space-5 py-space-3"
                >
                  <BrandAvatar ws={ws} size="md" />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span dir="auto" className="truncate text-body font-semibold text-text [text-align:match-parent]">{ws.name}</span>
                    <span className="truncate text-caption text-text-muted">{plan(ws)}</span>
                  </span>
                  {current && <Icon name="check" size={16} className="shrink-0 text-accent" />}
                </Link>
              );
            })}
          </div>
          <div className="mt-space-2 flex flex-col pt-space-2 shadow-rule-t">
            <Link href="/brands" onClick={close} className="mk-nav-item flex items-center gap-space-4 px-space-5 py-space-3 text-body text-text-muted">
              <Icon name="th-large" size={16} />
              {isAr ? "كل العلامات" : "All brands"}
            </Link>
            <Link href="/brands/new" onClick={close} className="mk-nav-item flex items-center gap-space-4 px-space-5 py-space-3 text-body text-text">
              <Icon name="plus" size={16} />
              {isAr ? "علامة جديدة" : "New brand"}
            </Link>
          </div>
        </div>
      )}
    </Popover>
  );
}
