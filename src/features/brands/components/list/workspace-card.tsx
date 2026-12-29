"use client";

import Link from "next/link";
import { AssetThumb, Badge, Progress } from "@/components/ui";
import { TeamRole, Workspace } from "@/types";
import { formatRelative } from "@/lib/utils";
import type { Lang } from "@/types/lang";
import { brandSetup, brandTile } from "@/lib/data/brandSetup";
import { isLive } from "@/lib/data/publication";
import { BRANDS_COPY } from "../../copy";

/**
 * A brand in the gallery (Stitch b1): its mark on a small tile and its state
 * at the top, the name, when it was edited and your role, then how far its
 * setup has come.
 *
 * `role` is the viewer's own role on the brand. Anything but owner means it
 * came to them through someone else's team, and its pill says so: otherwise
 * a brand they can only look at sits in the gallery like one they run.
 */
export function WorkspaceCard({
  workspace,
  role = "owner",
  lang = "en",
  c = BRANDS_COPY[lang],
}: {
  workspace: Workspace;
  role?: TeamRole | null;
  lang?: Lang;
  c?: (typeof BRANDS_COPY)["en"];
}) {
  const setup = brandSetup(workspace);
  const complete = setup.filter(step => step.done).length;
  const symbol = workspace.logo.symbol;
  const hasSymbol = symbol.phase === "attached" && symbol.url;
  // The site is really out: `sharedStatus` only says the brand has a paid plan.
  const published = isLive(workspace);

  const t = (en: string, ar: string) => lang === "ar" ? ar : en;
  return (
    <Link href={`/w/${workspace.slug}/overview`} aria-label={t(`Open ${workspace.name}`, `فتح \u2068${workspace.name}\u2069`)}
      className="mk-card flex h-full flex-col justify-between gap-space-8 rounded-card border border-hairline bg-card p-space-8">
      <div className="flex flex-col gap-space-6">
      <div className="flex items-start justify-between gap-space-4">
        <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-card border border-hairline bg-canvas">
          {hasSymbol ? <AssetThumb src={symbol.url} alt="" ground="--canvas" style={{ height: 28, width: "auto" }} /> : <span className="text-h3 font-semibold text-text">{brandTile(workspace)}</span>}
        </span>
        {workspace.isDemo ? (
          <Badge dot tone="neutral">{c.demo}</Badge>
        ) : (
          // Someone else's brand, one that is out, or one still being built.
          role && role !== "owner" ? <Badge dot tone="info">{c.shared}</Badge> : published ? <Badge dot tone="success">{c.published}</Badge> : <Badge dot tone="indigo">{c.draft}</Badge>
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-space-1">
        <span dir="auto" className="truncate text-h5 font-semibold text-text">{workspace.name}</span>
        <span className="text-caption font-semibold text-text-faint">
          {c.edited(formatRelative(workspace.updatedAt, undefined, lang))} · {c.roles[role ?? ""] ?? "—"}
        </span>
      </div>
      </div>
      <div className="flex flex-col gap-space-2">
        {/* A client gets no working document, so a setup count would be made
            up; what they can act on is whether the guideline is out. */}
        {role === "client" ? (
          <span className="text-caption text-text-muted">{workspace.published ? t("Guideline ready to review", "الدليل جاهز للمراجعة") : t("Guideline not published yet", "لم يُنشر الدليل بعد")}</span>
        ) : (
          <>
            <span className="flex items-center justify-between text-caption font-semibold">
              <span className="text-text-muted">{c.setupProgress}</span>
              <span className={`tabular-nums ${complete === setup.length ? "text-success" : "text-text"}`}>{t(`${complete} of ${setup.length}`, `${complete} من ${setup.length}`)}</span>
            </span>
            {/* Wrapped: the bar is flex-1, which flattens it to 0 in a column. */}
            <div className="flex"><Progress value={(complete / setup.length) * 100} size="md" tone={complete === setup.length ? "success" : "accent"} label={c.setupProgress} /></div>
          </>
        )}
      </div>
    </Link>
  );
}
