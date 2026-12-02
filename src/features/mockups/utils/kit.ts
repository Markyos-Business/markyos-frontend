/**
 * Everything a mockup is drawn from, for one language: the logo file for
 * that script, the brand's colours and its font, loaded and ready for a
 * canvas. Built only from what the brand has approved — nothing is invented.
 */

import { analyseMark } from "@/lib/markTone";
import type { Asset, LogoSlot, SlotKind, Workspace } from "@/types";
import type { MockupKit } from "./templates";

// Grounds and inks for paper, used when a brand has no colour of its own for them.
const PAPER = "#FAFAF7";
const INK = "#16161A";
const NEUTRAL = "#2D2D33";

/** The logo for a script: its own slot first, then the other script, then the symbol. */
export function logoFor(ws: Workspace, lang: "en" | "ar"): LogoSlot | null {
  const order: SlotKind[] = lang === "ar" ? ["arabic", "latin", "symbol"] : ["latin", "arabic", "symbol"];
  for (const kind of order) {
    const slot = ws.logo?.[kind];
    if (slot?.phase === "attached" && slot.url) return slot;
  }
  return null;
}

export const hasLogo = (ws: Workspace) => !!logoFor(ws, "en");

/** The primary colour (marked, else the first), and a second one that differs from it. */
export function brandColours(ws: Workspace) {
  const valid = (ws.colors ?? []).filter((c) => /^#[0-9a-f]{6}$/i.test(c.hex));
  const primary = valid.find((c) => c.isPrimary) ?? valid[0];
  const secondary = valid.find((c) => c !== primary);
  return { primary: primary?.hex ?? NEUTRAL, secondary: secondary?.hex ?? primary?.hex ?? NEUTRAL };
}

function load(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    // Brand files live on the API's media host; without CORS the PNG can't be saved.
    if (!/^(data|blob):/.test(url)) img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Couldn't load ${url}`));
    img.src = url;
  });
}

/** The interface's own face for a script, read from the page, as the last fallback. */
function interfaceFace(lang: "en" | "ar") {
  const value = getComputedStyle(document.documentElement).getPropertyValue(lang === "ar" ? "--font-arabic" : "--font-sans");
  return value.trim() || "system-ui, sans-serif";
}

/**
 * Loads the brand's font file for a script (every weight in its family) and
 * returns a canvas font stack with it first. A family named but not uploaded
 * is tried by name, in case it's installed.
 */
async function fontFor(ws: Workspace, lang: "en" | "ar", familyFiles: (ws: Workspace, a: Asset) => Asset[]) {
  const declared = lang === "ar" ? ws.typography?.arabicFamily : ws.typography?.latinFamily;
  const assetId = lang === "ar" ? ws.typography?.arabicFontAssetId : ws.typography?.latinFontAssetId;
  const asset = assetId ? ws.assets?.find((a) => a.id === assetId) : undefined;
  const parts: string[] = [];
  if (asset?.url) {
    const family = `mk-mockup-${asset.id.replace(/[^a-zA-Z0-9_-]/g, "")}`;
    await Promise.all(
      familyFiles(ws, asset).map(async (file) => {
        try {
          const face = new FontFace(family, `url("${file.url}")`, {
            weight: String(file.font?.weight ?? 400),
            style: file.font?.style ?? "normal",
          });
          document.fonts.add(await face.load());
        } catch {
          // A file that won't load leaves the next face in the stack to draw.
        }
      }),
    );
    parts.push(`"${family}"`);
  }
  if (declared?.trim()) parts.push(`"${declared.trim().replace(/"/g, "")}"`);
  parts.push(interfaceFace(lang));
  return parts.join(", ");
}

/** Builds the kit for `lang`. Rejects when the logo file can't be read. */
export async function loadKit(
  ws: Workspace,
  lang: "en" | "ar",
  familyFiles: (ws: Workspace, a: Asset) => Asset[],
): Promise<MockupKit> {
  const slot = logoFor(ws, lang);
  if (!slot?.url) throw new Error("No logo");
  const [img, light, profile, font] = await Promise.all([
    load(slot.url),
    slot.lightUrl ? load(slot.lightUrl).catch(() => undefined) : Promise.resolve(undefined),
    analyseMark(slot.url),
    fontFor(ws, lang, familyFiles),
  ]);
  const { primary, secondary } = brandColours(ws);
  const tagline = lang === "ar" ? ws.taglineAr || ws.tagline : ws.tagline || ws.taglineAr || "";
  return {
    dir: lang === "ar" ? "rtl" : "ltr",
    name: ws.name,
    tagline: tagline ?? "",
    primary,
    secondary,
    paper: PAPER,
    ink: INK,
    logo: { img, light, luminance: profile.luminance, tone: profile.tone },
    font,
  };
}
