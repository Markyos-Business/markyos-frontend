"use client";

import { Badge, BrandMark, Button } from "@/components/ui";
import { brandFontStacks } from "@/features/guideline-site";
import type { Lang, Workspace } from "@/types";
import { pick } from "../copy";
import { mainFont, mainLogo } from "../hooks/use-first-identity";
import { IDENTITY_COPY as c, TASK_COPY } from "../task-copy";
import { Swatches } from "./identity-editor";
import { TaskCard } from "./task-shell";

/** Q02: the draft as it stands, with nothing made up, and what it has and lacks. */
export function IdentityPreview({ ws, lang, onEdit, onSave }: { ws: Workspace; lang: Lang; onEdit: () => void; onSave: () => void }) {
  const p = (text: { en: string; ar: string }) => pick(text, lang);
  const logo = mainLogo(ws);
  const fonts = brandFontStacks(ws);
  const ar = ws.primaryLocale === "ar";
  const has = [
    { label: p(c.mainLogo), there: !!logo },
    { label: p(c.colorsCount(ws.colors.length)), there: ws.colors.length > 0 },
    { label: p(c.fonts), there: !!mainFont(ws).trim() },
    { label: p(c.voice), there: (ws.strategy.voiceTraits ?? []).length > 0 },
    { label: p(c.examples), there: ws.assets.some((a) => a.type === "mockup" || a.type === "photo") },
  ];

  return (
    <div className="grid grid-cols-1 items-start gap-space-8 lg:grid-cols-3" data-identity-draft>
      <TaskCard className="flex flex-col gap-space-8 lg:col-span-2">
        <div className="flex flex-wrap items-end justify-between gap-space-5 border-b border-hairline pb-space-8">
          <div className="flex min-w-0 flex-col items-start gap-space-4">
            <Badge>{p(c.unpublished)}</Badge>
            <h1 className="text-h2 font-bold break-words text-text">{p(c.thisIs(ws.name))}</h1>
          </div>
          <Button variant="secondary" onClick={onEdit}>
            {p(TASK_COPY.edit)}
          </Button>
        </div>

        <div className="flex flex-col gap-space-4">
          <h2 className="text-body font-semibold text-text">{p(c.onGrounds)}</h2>
          <div className="grid grid-cols-1 gap-space-6 sm:grid-cols-2">
            {[false, true].map((dark) => (
              // The grounds are the brand's paper and ink, not the interface's: the same in both themes.
              <div key={String(dark)} className="grid h-36 place-items-center rounded-card border border-hairline px-space-6" style={{ background: dark ? "#141414" : "#ffffff", color: dark ? "#ffffff" : "#111318" }}>
                {logo ? (
                  <BrandMark src={logo.url} lightSrc={logo.lightUrl} alt={ws.name} onDark={dark} style={{ maxWidth: 200, maxHeight: 72 }} />
                ) : (
                  <span dir="auto" className="max-w-full truncate text-h3 font-bold">{ws.name}</span>
                )}
              </div>
            ))}
          </div>
          {!logo && <p className="text-caption text-text-muted">{p(c.noLogo)}</p>}
        </div>

        <div className="grid grid-cols-1 gap-space-6 sm:grid-cols-2">
          <div className="flex flex-col gap-space-4 rounded-card border border-hairline bg-surface-1 p-space-6">
            <h2 className="text-body font-semibold text-text">{p(c.savedColors)}</h2>
            {ws.colors.length ? <Swatches ws={ws} /> : <p className="text-body text-text-muted">{p(c.noColors)}</p>}
          </div>
          <div className="flex min-w-0 flex-col gap-space-3 rounded-card border border-hairline bg-surface-1 p-space-6">
            <h2 className="text-body font-semibold text-text">{p(c.font)}</h2>
            <bdi dir="ltr" className="truncate text-start text-caption text-text-muted rtl:text-end">{mainFont(ws)}</bdi>
            <p dir={ar ? "rtl" : "ltr"} className="text-h5 text-text" style={{ fontFamily: ar ? fonts.arabic : fonts.latin }}>
              {ar ? c.fontSample.ar : c.fontSample.en}
            </p>
          </div>
        </div>
      </TaskCard>

      <TaskCard className="flex flex-col gap-space-6 !p-space-8">
        <h2 className="text-h5 font-bold text-text">{p(c.status)}</h2>
        <ul className="flex flex-col gap-space-3">
          {has.map((row) => (
            <li key={row.label} className={`flex items-center justify-between gap-space-4 rounded-lg px-space-5 py-space-4 text-body ${row.there ? "bg-surface-1 text-text" : "border border-dashed border-line-strong text-text-muted"}`}>
              {row.label}
              <Badge tone={row.there ? "success" : "neutral"}>{p(row.there ? c.present : c.missing)}</Badge>
            </li>
          ))}
        </ul>
        <Button variant="primary" size="lg" block onClick={onSave}>
          {p(c.saveDraft)}
        </Button>
        <Button variant="secondary" block onClick={onEdit}>
          {p(c.backToEdit)}
        </Button>
      </TaskCard>
    </div>
  );
}
