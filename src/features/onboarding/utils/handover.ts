import type { Workspace } from "@/types";

export type HandoverKey = "identity" | "files" | "voice";
export type HandoverItem = { key: HandoverKey; ready: boolean; logos: number; colors: number; files: number; traits: number };

/** The logos that are really there, not still uploading. */
export const attachedLogos = (ws: Workspace) => Object.values(ws.logo).filter((slot) => slot.phase === "attached" && slot.url);

/**
 * What a client would receive now: the identity, the files and the voice,
 * each ready or not. A new brand already has default fonts, so the identity
 * needs a logo or a colour.
 */
export function handoverItems(ws: Workspace): HandoverItem[] {
  const counts = { logos: attachedLogos(ws).length, colors: ws.colors.length, files: ws.assets.length, traits: (ws.strategy.voiceTraits ?? []).length };
  return [
    { key: "identity", ready: counts.logos + counts.colors > 0, ...counts },
    { key: "files", ready: counts.files > 0, ...counts },
    { key: "voice", ready: counts.traits > 0, ...counts },
  ];
}
