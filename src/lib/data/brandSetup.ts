import type { Workspace } from "@/types";
import { initialsFor } from "@/lib/utils";

/** Derived from saved brand data, so cards, overview and publishing agree. */
export function brandSetup(ws: Workspace) {
  const base = `/w/${ws.slug}`;
  const purpose = ws.primaryLocale === "ar" ? ws.strategy.purposeAr : ws.strategy.purpose;
  return [
    { key: "logo", label: "Add your logo", arLabel: "أضف شعارك", done: Object.values(ws.logo).some(s => s.phase === "attached"), href: `${base}/visual-identity?tab=logo` },
    { key: "colors", label: "Add brand colours", arLabel: "أضف ألوان البراند", done: ws.colors.length > 0, href: `${base}/visual-identity?tab=color` },
    { key: "fonts", label: "Choose your fonts", arLabel: "اختر خطوطك", done: !!(ws.typography.latinFamily?.trim() && ws.typography.arabicFamily?.trim()), href: `${base}/visual-identity?tab=typography` },
    { key: "purpose", label: "Write your purpose", arLabel: "اكتب غاية البراند", done: !!purpose?.trim(), href: `${base}/strategy/purpose` },
    { key: "publish", label: "Publish your guideline", arLabel: "انشر دليل البراند", done: !!ws.published, href: `${base}/builder` },
  ];
}

/** A brand's fallback mark when it has no logo: one letter (see `initialsFor`). */
export function brandInitials(name: string) {
  return initialsFor(name);
}

/** A larger tile's fallback: the brand's own short mark ("نجد"), up to four letters, else one letter. */
export function brandTile(ws: Pick<Workspace, "name" | "initials">) {
  const own = ws.initials?.trim();
  return own && Array.from(own).length <= 4 ? own : brandInitials(ws.name);
}

type MarkOptions = {
  /** A small tile (avatar, switcher, rail): the symbol or nothing, never a squeezed wordmark. */
  symbolOnly?: boolean;
  /** The reader's interface language picks the wordmark; the brand's own language otherwise. */
  lang?: "en" | "ar";
};

/** The brand's logo for an avatar-sized spot: the symbol, else a wordmark (see `MarkOptions`). */
export function brandMarkUrl(ws: Pick<Workspace, "logo" | "primaryLocale">, options: MarkOptions = {}): string | null {
  return brandMarkSources(ws, options)?.src ?? null;
}

/** The same artwork as `brandMarkUrl`, with the brand's own light version when it uploaded one. */
export function brandMarkSources(ws: Pick<Workspace, "logo" | "primaryLocale">, { symbolOnly = false, lang }: MarkOptions = {}): { src: string; lightSrc?: string } | null {
  const ar = (lang ?? ws.primaryLocale) === "ar";
  const order = symbolOnly ? (["symbol"] as const) : (["symbol", ar ? "arabic" : "latin", ar ? "latin" : "arabic"] as const);
  for (const kind of order) {
    const slot = ws.logo?.[kind];
    if (slot?.phase === "attached" && slot.url) return { src: slot.url, lightSrc: slot.lightUrl };
  }
  return null;
}
