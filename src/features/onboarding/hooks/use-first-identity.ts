"use client";

import { useState } from "react";
import { useAppActions } from "@/contexts/AppContext";
import { logoFromFile, validateLogoFile } from "@/features/visual-identity";
import { defaultTypography } from "@/lib/data/mockData";
import type { ColorSwatch, Lang, Workspace } from "@/types";
import { IDENTITY_COPY as c } from "../task-copy";
import { attachedLogos } from "../utils/handover";

/** A quick start, not the whole palette: the rest is added in Visual identity. */
export const MAX_QUICK_COLORS = 6;

/** The logo the brand's own language uses, else the first one it has. */
export function mainLogo(ws: Workspace) {
  const own = ws.logo[ws.primaryLocale === "ar" ? "arabic" : "latin"];
  return own.phase === "attached" && own.url ? own : (attachedLogos(ws)[0] ?? null);
}

/** The font the brand writes its own language in. */
export const mainFont = (ws: Workspace) => (ws.primaryLocale === "ar" ? ws.typography.arabicFamily : ws.typography.latinFamily);

/** Someone chose the font: a new brand starts with the default ones. */
export function fontChosen(ws: Workspace) {
  const start = defaultTypography();
  return mainFont(ws) !== (ws.primaryLocale === "ar" ? start.arabicFamily : start.latinFamily) || !!(ws.typography.arabicFontAssetId || ws.typography.latinFontAssetId);
}

/** The first identity's edits, each saved into the brand as it's made. */
export function useFirstIdentity(ws: Workspace, lang: Lang) {
  const { updateLogoSlot, addColor, updateColor, removeColor, setTypography } = useAppActions();
  const [logoError, setLogoError] = useState<{ en: string; ar: string } | null>(null);
  // Rows still being typed: a colour joins the brand once it's a whole hex.
  const [drafts, setDrafts] = useState<number[]>([]);

  async function attachLogo(file: File) {
    if (!validateLogoFile(file).ok) return setLogoError(c.logoRefused);
    setLogoError(null);
    try {
      const patch = await logoFromFile(file);
      updateLogoSlot(ws.id, mainLogo(ws)?.kind ?? (ws.primaryLocale === "ar" ? "arabic" : "latin"), patch);
    } catch {
      setLogoError(c.logoUnreadable);
    }
  }

  const addRow = () => setDrafts((d) => [...d, (d[d.length - 1] ?? 0) + 1]);
  const dropRow = (id: number) => setDrafts((d) => d.filter((x) => x !== id));

  function saveNew(row: number, hex: string) {
    dropRow(row);
    if (ws.colors.some((s) => s.hex.toLowerCase() === hex.toLowerCase())) return;
    const n = ws.colors.length;
    addColor(ws.id, { name: c.colorName(n)[lang], hex, isPrimary: n === 0 });
  }

  const recolor = (swatch: ColorSwatch, hex: string) => {
    if (hex.toLowerCase() !== swatch.hex.toLowerCase()) updateColor(ws.id, swatch.id, { name: swatch.name, hex });
  };

  function saveFont(name: string) {
    const family = name.trim();
    if (!family || family === mainFont(ws)) return;
    setTypography(ws.id, ws.primaryLocale === "ar" ? { arabicFamily: family } : { latinFamily: family });
  }

  const started = !!mainLogo(ws) || ws.colors.length > 0 || fontChosen(ws);
  return { attachLogo, logoError, drafts, addRow, dropRow, saveNew, recolor, removeColor: (id: string) => removeColor(ws.id, id), saveFont, started };
}
