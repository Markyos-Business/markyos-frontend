"use client";

import { Icon } from "@/components/ui";
import type { AssetType } from "@/types";

/**
 * The library's four folders (Stitch c9). Every file type belongs to exactly
 * one, so the folders split the whole library and their counts add up to it.
 */
export type FolderKey = "marks" | "type" | "imagery" | "documents";

export const FOLDERS: { key: FolderKey; icon: string; label: string; arLabel: string; types: (AssetType | "logo")[] }[] = [
  { key: "marks", icon: "shapes", label: "Logos & icons", arLabel: "الشعارات والأيقونات", types: ["logo", "icon"] },
  { key: "type", icon: "font", label: "Fonts & type", arLabel: "الخطوط والطباعة", types: ["font"] },
  { key: "imagery", icon: "image", label: "Photos & patterns", arLabel: "الصور والأنماط", types: ["photo", "pattern", "graphic", "illustration"] },
  { key: "documents", icon: "file-alt", label: "Templates & guides", arLabel: "القوالب والأدلة", types: ["pdf", "mockup", "export"] },
];

export const folderOf = (type: AssetType | "logo"): FolderKey => FOLDERS.find((f) => f.types.includes(type))?.key ?? "documents";

/** "SVG · PNG · PDF": the formats a folder holds, from its files' names. */
export function formatsOf(fileNames: string[]): string {
  const seen = new Set<string>();
  for (const name of fileNames) {
    const ext = name.includes(".") ? name.split(".").pop()!.toUpperCase() : "";
    if (ext && ext.length <= 5) seen.add(ext);
  }
  return [...seen].slice(0, 4).join(" · ");
}

/** The four folder cards: each a filter, pressed while its files are the ones shown. */
export function FolderCards({
  counts,
  formats,
  active,
  onSelect,
  isAr,
}: {
  counts: Record<FolderKey, number>;
  formats: Record<FolderKey, string>;
  active: FolderKey | "all";
  onSelect: (key: FolderKey | "all") => void;
  isAr: boolean;
}) {
  return (
    <div role="group" aria-label={isAr ? "المجلدات" : "Folders"} className="grid grid-cols-2 gap-space-4 lg:grid-cols-4">
      {FOLDERS.map((f, i) => {
        const on = active === f.key;
        const n = counts[f.key];
        return (
          <button /* button-audit-ignore: a folder card, a filter drawn as the comp's card */
            key={f.key}
            type="button"
            aria-pressed={on}
            onClick={() => onSelect(on ? "all" : f.key)}
            className={`mk-tap flex min-w-0 cursor-pointer flex-col gap-space-3 rounded-card border p-space-5 text-start ${
              on ? "border-text bg-canvas outline outline-1 outline-text" : "border-hairline bg-surface-0"
            }`}
          >
            <span className="flex items-center justify-between gap-space-3">
              <span className={`grid size-9 place-items-center rounded-control ${on ? "bg-accent text-accent-ink" : "bg-surface-2 text-text"}`}>
                <Icon name={f.icon} size={18} />
              </span>
              <span className="font-mono text-caption tabular-nums text-text-muted">
                {isAr ? `${n} ${n === 1 ? "ملف" : "ملفات"}` : `${n} file${n === 1 ? "" : "s"}`}
              </span>
            </span>
            <span className="text-body font-bold text-text">
              <span className="tabular-nums">{String(i + 1).padStart(2, "0")}</span> · {isAr ? f.arLabel : f.label}
            </span>
            <span dir="ltr" className="min-h-4 text-caption text-text-muted rtl:text-end">{formats[f.key] || "—"}</span>
          </button>
        );
      })}
    </div>
  );
}
