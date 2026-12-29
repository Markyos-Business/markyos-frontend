"use client";

// The pieces the four designer templates (Editorial, Bold bento, Minimal dark,
// Presentation) share. Each template keeps its own chrome and section frame;
// what's here is what would otherwise be written four times the same way: the
// brand chip, the download button, the body of one flow item, and the root that
// emits the theme and holds the download panel.

import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { BrandMark, Icon } from "@/components/ui";
import { initialsFor } from "@/lib/utils";
import { navLogo, navMark } from "../../../utils/brand-logo";
import { themeCssVars } from "../../../utils/theme";
import { DownloadPanel } from "../../documents/download-panel";
import { BlockRenderer } from "../../content/block-renderer";
import { FixedSectionBody } from "../../content/content";
import { SectionNoteProvider } from "../../live/live-edit";
import type { SectionTitles } from "../../live/flow-helpers";
import type { TemplateProps } from "../../../types";

/** The designer templates' wording for the derived sections, until a studio renames one. */
export const STITCH_TITLES: SectionTitles = {
  overview: ["Overview", "نظرة عامة"],
  statement: ["Statement", "العبارة"],
  strategy: ["Strategy", "الاستراتيجية"],
  logo: ["Logo system", "نظام الشعار"],
  misuse: ["Incorrect use", "الاستخدام الخاطئ"],
  "app-icon": ["App icon", "أيقونة التطبيق"],
  color: ["Colour palette", "لوحة الألوان"],
  typography: ["Typography", "الخطوط"],
  mockups: ["In use", "التطبيقات"],
  photography: ["Photography", "التصوير"],
  patterns: ["Pattern", "النقوش"],
  icons: ["Icons", "الأيقونات"],
  social: ["Social media", "وسائل التواصل"],
  personas: ["Personas", "الشخصيات"],
  voice: ["Voice", "نبرة الصوت"],
  departments: ["Departments", "أقسام الشركة"],
};

/** Monospaced labels: section numbers, hex values, file formats. */
export const MONO: CSSProperties = { fontFamily: "var(--font-mono, ui-monospace, Menlo, monospace)" };

/**
 * A section's eyebrow: its number, then its name in the other language, as the
 * designer's comps do ("02 · LOGO SYSTEM" over «نظام الشعار»). Authored blocks
 * have no fixed name to translate, so they carry the number alone.
 */
export function eyebrowOf(id: string, index: number, isAr: boolean): string {
  const pair = STITCH_TITLES[id];
  return pair ? `${num(index)} · ${isAr ? pair[0] : pair[1]}` : num(index);
}

/** "02" for the second section. */
export function num(i: number): string {
  return String(i).padStart(2, "0");
}

/** The page root: theme variables, direction, font, and the download panel. */
export function StitchRoot({
  props,
  className = "",
  style,
  children,
}: {
  props: TemplateProps;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const { ws, isAr, theme, sectionNote, downloadOpen, setDownloadOpen } = props;
  return (
    <SectionNoteProvider lookup={sectionNote}>
      <div
        dir={isAr ? "rtl" : "ltr"}
        className={`min-h-screen ${className}`}
        data-guideline-surface=""
        style={{
          ...themeCssVars(theme),
          background: "var(--g-canvas)",
          color: "var(--g-text)",
          fontFamily: isAr ? "var(--font-arabic)" : "var(--font-sans)",
          ...style,
        }}
      >
        {children}
        {downloadOpen && <DownloadPanel workspace={ws} isAr={isAr} onClose={() => setDownloadOpen(false)} />}
      </div>
    </SectionNoteProvider>
  );
}

/**
 * The brand's chip for a top bar: the lockup when there is one, else the mark
 * (or initials) on a small tile beside the name.
 */
export function BrandChip({
  props,
  tile = { background: "var(--g-accent)", color: "var(--g-accent-ink)" },
  tileOnDark,
  sub,
  tag,
}: {
  props: TemplateProps;
  tile?: CSSProperties;
  /** Whether the tile's ground is dark, so a mono mark reverses. Defaults to the accent's. */
  tileOnDark?: boolean;
  sub?: string;
  tag?: string;
}) {
  const { ws, isAr, theme } = props;
  const logo = navLogo(ws, isAr);
  const mark = navMark(ws);
  if (logo.isLockup) {
    return <BrandMark src={logo.src} lightSrc={logo.lightSrc} alt={ws.name} onDark={!theme.isLight} style={{ height: 28, width: "auto", maxWidth: "min(180px, 40cqi)" }} />;
  }
  return (
    <div className="flex items-center gap-2.5 min-w-0">
      <span className="w-9 h-9 grid place-items-center shrink-0 overflow-hidden font-semibold text-[14px]" style={{ borderRadius: "var(--g-radius-md)", ...tile }}>
        {mark.src ? <BrandMark src={mark.src} lightSrc={mark.lightSrc} alt={ws.name} onDark={tileOnDark ?? theme.accentInk === "#ffffff"} style={{ maxWidth: 22, maxHeight: 22 }} /> : initialsFor(ws.name)}
      </span>
      <span className="flex flex-col min-w-0">
        <span className="flex items-center gap-2 min-w-0">
          <span dir="auto" className="font-semibold text-[15px] truncate" style={{ fontFamily: "var(--font-display)" }}>{ws.name}</span>
          {tag && (
            <span className="px-1.5 py-0.5 text-[11px] shrink-0" style={{ ...MONO, borderRadius: "var(--g-radius-sm)", background: "var(--g-surface-2)", color: "var(--g-text-muted)" }}>
              {tag}
            </span>
          )}
        </span>
        {sub && <span dir="auto" className="text-[12px] truncate" style={{ color: "var(--g-text-faint)" }}>{sub}</span>}
      </span>
    </div>
  );
}

/** A guideline-site button: filled, outlined, or on the accent. Templates are exempt from the app kit. */
export function GButton({
  children,
  onClick,
  tone = "solid",
  icon,
  label,
  className = "",
}: {
  children?: ReactNode;
  onClick?: () => void;
  tone?: "solid" | "outline" | "accent" | "light";
  icon?: string;
  label?: string;
  className?: string;
}) {
  const look: Record<string, CSSProperties> = {
    solid: { background: "var(--g-text)", color: "var(--g-canvas)" },
    light: { background: "var(--g-text)", color: "var(--g-canvas)" },
    outline: { background: "var(--g-card-bg)", color: "var(--g-text)", boxShadow: "inset 0 0 0 1px var(--g-hairline)" },
    accent: { background: "var(--g-accent)", color: "var(--g-accent-ink)" },
  };
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`h-10 px-4 inline-flex items-center justify-center gap-2 text-[13px] font-semibold cursor-pointer whitespace-nowrap shrink-0 ${className}`}
      style={{ borderRadius: "var(--g-radius-md)", ...look[tone] }}
    >
      {icon && <Icon name={icon} size={16} />}
      {children}
    </button>
  );
}

/** The links to the site's custom pages, for a template's nav. */
export function PageLinks({ props, className = "", style }: { props: TemplateProps; className?: string; style?: (active: boolean) => CSSProperties }) {
  const { ws, isAr, pages, activePage } = props;
  return (
    <>
      {activePage && (
        <Link href={`/v/${ws.slug}`} className={className} style={style?.(false)}>
          {isAr ? "الرئيسية" : "Home"}
        </Link>
      )}
      {pages.map((p) => (
        <Link key={p.id} href={`/v/${ws.slug}/p/${p.slug}`} className={className} style={style?.(activePage?.id === p.id)}>
          {isAr ? p.arName : p.name}
        </Link>
      ))}
    </>
  );
}

/** The body of one flow item that isn't the overview or the statement. */
export function FlowBody({ item, props }: { item: TemplateProps["flow"][number]; props: TemplateProps }) {
  const { ws, isAr, theme, attachedSlots, photoAssets, iconAssets, mockupAssets, publishedDepartments } = props;
  if (item.kind === "block") return <BlockRenderer block={item.block} ws={ws} isAr={isAr} />;
  const ctx = { ws, isAr, onDark: !theme.isLight, attachedSlots, photoAssets, iconAssets, mockupAssets, publishedDepartments };
  return <FixedSectionBody id={item.id} ctx={ctx} />;
}

/** True for a divider block, which every template draws bare. */
export function isDivider(item: TemplateProps["flow"][number]): boolean {
  return item.kind === "block" && item.block.kind === "divider";
}

/** Files in the brand's kit, by the groups the designer's asset boxes use. */
export function kitGroups(ws: TemplateProps["ws"], attachedSlots: TemplateProps["attachedSlots"], isAr: boolean) {
  const count = (types: string[]) => ws.assets.filter((a) => types.includes(a.type)).length;
  const groups = [
    { key: "logos", label: isAr ? "الشعارات (SVG / PNG)" : "Logos (SVG / PNG)", value: attachedSlots.length + count(["logo", "icon"]), meta: "SVG / PNG" },
    { key: "fonts", label: isAr ? "عائلة الخطوط" : "Typefaces", value: count(["font"]), meta: "OTF / WOFF2" },
    { key: "docs", label: isAr ? "ملفات الطباعة والتغليف" : "Print and packaging files", value: count(["pdf", "mockup", "export"]), meta: "PDF / AI" },
  ];
  return groups.filter((g) => g.value > 0);
}

/** "8 files" / «8 ملفات». */
export function filesLabel(n: number, isAr: boolean): string {
  if (!isAr) return `${n} ${n === 1 ? "file" : "files"}`;
  return n === 1 ? "ملف واحد" : n === 2 ? "ملفان" : n <= 10 ? `${n} ملفات` : `${n} ملفًا`;
}
