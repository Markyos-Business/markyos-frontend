"use client";

import { type ReactNode, useState } from "react";
import { Badge, BrandMark, Button, HexColorInput, Icon, IconButton, InputField, UploadButton } from "@/components/ui";
import { brandFontStacks } from "@/features/guideline-site";
import { bestInkOn } from "@/lib/contrast";
import { initialsFor, formatBytes } from "@/lib/utils";
import type { Lang, Workspace } from "@/types";
import { pick } from "../copy";
import { MAX_QUICK_COLORS, mainFont, mainLogo, type useFirstIdentity } from "../hooks/use-first-identity";
import { IDENTITY_COPY as c, TASK_COPY } from "../task-copy";
import { TaskCard } from "./task-shell";

const Group = ({ title, side, children }: { title: string; side?: ReactNode; children: ReactNode }) => (
  <div role="group" aria-label={title} className="flex flex-col gap-space-4 rounded-card border border-hairline bg-surface-1 p-space-6">
    <div className="flex min-h-ctl-sm items-center justify-between gap-space-4">
      <h2 className="text-body font-semibold text-text">{title}</h2>
      {side}
    </div>
    {children}
  </div>
);

/** Q01: what they have on the start side, and the guide taking shape beside it. */
export function IdentityEditor({ ws, lang, edit, onPreview }: { ws: Workspace; lang: Lang; edit: ReturnType<typeof useFirstIdentity>; onPreview: () => void }) {
  const p = (text: { en: string; ar: string }) => pick(text, lang);
  const logo = mainLogo(ws);
  const [asked, setAsked] = useState(false);
  const missing = asked && !edit.started;
  const upload = (label: string) => (
    <UploadButton variant="secondary" size="sm" accept=".svg,.png" inputLabel={p(c.upload)} onFiles={(files) => void edit.attachLogo(files[0])}>
      {label}
    </UploadButton>
  );

  return (
    <div className="grid grid-cols-1 items-start gap-space-8 lg:grid-cols-3">
      <TaskCard className="flex flex-col gap-space-8 !p-space-8">
        <div className="flex flex-col gap-space-2">
          <h1 className="text-h3 font-bold text-text">{p(c.title)}</h1>
          <p className="text-body text-text-muted">{p(c.sub)}</p>
        </div>

        <Group title={p(c.logo)} side={logo && <Badge tone="success">{p(c.ready)}</Badge>}>
          {logo ? (
            <div className="flex items-center gap-space-4 rounded-lg border border-hairline bg-surface-0 p-space-4" data-identity-logo>
              <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg bg-surface-2">
                <BrandMark src={logo.url} lightSrc={logo.lightUrl} alt="" onDark={false} plate style={{ maxWidth: 32, maxHeight: 32 }} />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <bdi dir="ltr" className="truncate text-start text-caption font-semibold text-text rtl:text-end">{logo.fileName}</bdi>
                <span dir="ltr" className="text-start text-caption text-text-muted rtl:text-end">{logo.fileSizeKB ? formatBytes(logo.fileSizeKB) : ""}</span>
              </span>
              {upload(p(c.replace))}
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-space-4">
              <span className="text-caption text-text-muted">{p(c.logoHint)}</span>
              {upload(p(c.upload))}
            </div>
          )}
          {edit.logoError && (
            <p role="alert" className="text-caption font-semibold text-danger">
              {p(edit.logoError)}
            </p>
          )}
        </Group>

        <Group
          title={p(c.colors)}
          side={
            ws.colors.length + edit.drafts.length < MAX_QUICK_COLORS && (
              <Button variant="ghost" size="sm" icon={<Icon name="plus" size={16} />} onClick={edit.addRow}>
                {p(c.addColor)}
              </Button>
            )
          }
        >
          {ws.colors.length + edit.drafts.length === 0 && <p className="text-caption text-text-muted">{p(c.noColors)}</p>}
          {ws.colors.slice(0, MAX_QUICK_COLORS).map((swatch, i) => (
            <ColorRow key={swatch.id} name={swatch.name || p(c.colorName(i))} hex={swatch.hex} lang={lang} onHex={(hex) => edit.recolor(swatch, hex)} onRemove={() => edit.removeColor(swatch.id)} />
          ))}
          {edit.drafts.map((row, i) => (
            <ColorRow key={`new-${row}`} name={p(c.colorName(ws.colors.length + i))} hex="" lang={lang} autoFocus onHex={(hex) => edit.saveNew(row, hex)} onRemove={() => edit.dropRow(row)} />
          ))}
        </Group>

        <Group title={p(c.fonts)}>
          <InputField
            key={mainFont(ws)}
            aria-label={p(c.fonts)}
            dir="ltr"
            defaultValue={mainFont(ws)}
            maxLength={80}
            hint={p(c.fontHint)}
            onBlur={(e) => edit.saveFont(e.target.value)}
          />
        </Group>

        <div className="flex flex-col gap-space-4">
          {missing && (
            <p role="alert" className="text-caption font-semibold text-danger">
              {p(c.needOne)}
            </p>
          )}
          <Button variant="primary" size="lg" block onClick={() => (edit.started ? onPreview() : setAsked(true))}>
            {p(c.preview)}
          </Button>
          <Button variant="secondary" block href={`/w/${ws.slug}/builder`}>
            {p(c.manual)}
          </Button>
        </div>
      </TaskCard>

      <MiniGuide ws={ws} lang={lang} />
    </div>
  );
}

function ColorRow({ name, hex, lang, autoFocus, onHex, onRemove }: { name: string; hex: string; lang: Lang; autoFocus?: boolean; onHex: (hex: string) => void; onRemove: () => void }) {
  return (
    <div className="flex items-center gap-space-4 rounded-lg border border-hairline bg-surface-0 px-space-5 py-space-2" data-identity-color>
      <div className="min-w-0 flex-1">
        <HexColorInput aria-label={name} size="sm" picker value={hex} placeholder="#111318" autoFocus={autoFocus} onValueChange={onHex} />
      </div>
      <span dir="auto" className="max-w-24 shrink-0 truncate text-caption text-text-muted">{name}</span>
      <IconButton icon="times" size="sm" label={`${pick(TASK_COPY.remove, lang)}: ${name}`} onClick={onRemove} />
    </div>
  );
}

/** The guide's first page in small, from what's saved so far. */
function MiniGuide({ ws, lang }: { ws: Workspace; lang: Lang }) {
  const p = (text: { en: string; ar: string }) => pick(text, lang);
  const logo = mainLogo(ws);
  const fonts = brandFontStacks(ws);
  const ar = ws.primaryLocale === "ar";
  const primary = (ws.colors.find((s) => s.isPrimary) ?? ws.colors[0])?.hex ?? "#111318";
  const ink = bestInkOn(primary)?.ink ?? "#ffffff";
  return (
    <section aria-label={p(c.live)} className="overflow-hidden rounded-card border border-hairline bg-surface-0 lg:col-span-2" data-identity-preview>
      <div className="flex items-center justify-between gap-space-5 border-b border-hairline bg-surface-1 px-space-8 py-space-5 text-caption text-text-muted">
        <span>{p(c.live)}</span>
        <span className="flex items-center gap-space-2">
          <Icon name="lock" size={14} />
          {p(c.onlyYou)}
        </span>
      </div>
      <div className="flex flex-col gap-space-8 p-space-8 sm:p-space-10">
        <div className="flex flex-col items-start gap-space-5 rounded-card p-space-8 sm:p-space-10" style={{ background: primary, color: ink }}>
          <span className="grid h-14 min-w-14 max-w-40 place-items-center overflow-hidden rounded-lg bg-white px-space-4 text-h4 font-bold text-[#111318]">
            {logo ? <BrandMark src={logo.url} alt="" onDark={false} style={{ maxWidth: 128, maxHeight: 40 }} /> : initialsFor(ws.name)}
          </span>
          <p dir="auto" className="text-h1 font-bold break-words">{ws.name}</p>
          <p className="text-body">{p(c.draftOf)}</p>
        </div>
        <div className="grid grid-cols-1 gap-space-6 sm:grid-cols-2">
          <div className="flex flex-col gap-space-5 rounded-card border border-hairline p-space-6">
            <span className="text-caption text-text-muted">{p(c.palette)}</span>
            {ws.colors.length ? <Swatches ws={ws} /> : <span className="text-body text-text-muted">{p(c.noColors)}</span>}
          </div>
          <div className="flex min-w-0 flex-col gap-space-3 rounded-card border border-hairline p-space-6">
            <span className="text-caption text-text-muted">{p(c.chosenFont)}</span>
            <span dir={ar ? "rtl" : "ltr"} className="text-h3 text-text" style={{ fontFamily: ar ? fonts.arabic : fonts.latin }}>
              {ar ? c.sample.ar : c.sample.en}
            </span>
            <bdi dir="ltr" className="truncate text-start text-caption text-text-muted rtl:text-end">{mainFont(ws)}</bdi>
          </div>
        </div>
      </div>
    </section>
  );
}

/** The saved colours as tiles, each with its hex in ink that reads on it. */
export function Swatches({ ws }: { ws: Workspace }) {
  return (
    <ul className="flex flex-wrap gap-space-3">
      {ws.colors.slice(0, MAX_QUICK_COLORS).map((s) => (
        <li key={s.id} dir="ltr" className="flex h-14 min-w-24 flex-1 items-end rounded-lg px-space-4 py-space-3 text-caption shadow-edge" style={{ background: s.hex, color: bestInkOn(s.hex)?.ink }}>
          {s.hex.toUpperCase()}
        </li>
      ))}
    </ul>
  );
}
