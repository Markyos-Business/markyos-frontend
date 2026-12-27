"use client";

import { Skeleton } from "@/components/ui";

/**
 * What a brand page shows while the app is still loading the brand: the
 * sidebar's and the page's shapes, so the screen is never blank and nothing
 * jumps when the real page arrives. Never shown for a brand that turns out
 * not to exist; the layout sends that one to the gallery.
 */
export function BrandLoading() {
  return (
    <div aria-busy="true" className="flex h-screen overflow-hidden bg-canvas">
      {/* The sidebar's real shape (the wordmark, the brand's box, then the groups and the bottom rows)
          and the framed page beside it, so nothing moves when they arrive. */}
      <div className="hidden w-sidebar shrink-0 flex-col px-space-2 md:flex">
        <div className="flex items-center justify-between px-space-2 pb-space-6 pt-space-4"><Skeleton className="h-7 w-28 rounded-sm" /><Skeleton className="size-4 rounded-sm" /></div>
        <div className="flex items-center gap-space-4 rounded-control border border-hairline bg-surface-0 p-space-3">
          <Skeleton className="size-6 rounded-sm" />
          <Skeleton className="h-3.5 w-24 rounded-sm" />
        </div>
        <div className="flex flex-1 flex-col gap-space-6 pt-space-6">
          {[2, 2, 3, 3].map((rows, group) => (
            <div key={group} className="flex flex-col gap-0.5">
              {group > 0 && <Skeleton className="mx-space-3 my-space-1 h-3 w-20 rounded-sm" />}
              {Array.from({ length: rows }, (_, i) => (
                <div key={i} className="flex h-8.5 items-center gap-space-3 px-space-3">
                  <Skeleton className="size-4 rounded-sm" />
                  <Skeleton className="h-3.5 w-24 rounded-sm" />
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-0.5 border-t border-hairline py-space-3">
          {[0, 1].map((i) => <div key={i} className="flex h-8.5 items-center gap-space-3 px-space-3"><Skeleton className="size-4 rounded-sm" /><Skeleton className="h-3.5 w-24 rounded-sm" /></div>)}
        </div>
      </div>
      <div className="flex min-w-0 flex-1 flex-col bg-surface-0 md:my-space-3 md:me-space-3 md:rounded-frame md:border md:border-hairline">
        <div className="flex h-14 shrink-0 items-center border-b border-hairline px-space-8"><Skeleton className="h-4 w-48 rounded-sm" /></div>
        <div className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col gap-space-8 p-space-10">
          <Skeleton className="h-8 w-64 rounded-sm" />
          <Skeleton className="min-h-0 w-full flex-1 rounded-card" />
        </div>
      </div>
    </div>
  );
}
