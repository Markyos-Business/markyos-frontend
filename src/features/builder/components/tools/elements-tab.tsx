"use client";

import { SearchField } from "@/components/ui";
import { useMemo, useState } from "react";
import { EmptyHint, Icon } from "@/components/ui";
import { ALL_BLOCK_KINDS, BLOCK_DRAG_TYPE, BLOCK_META, CATEGORY_META, CATEGORY_ORDER } from "@/features/guideline-site";
import type { BlockKind } from "@/types";

type ElementsTabProps = {
  isAr: boolean;
  onAdd: (kind: BlockKind) => void;
  onDraggingKind: (kind: BlockKind | null) => void;
};

/** The element palette: searchable, grouped by category, each clickable or draggable onto the page. */
export function ElementsTab({ isAr, onAdd, onDraggingKind }: ElementsTabProps) {
  const [query, setQuery] = useState("");
  const matchingKinds = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_BLOCK_KINDS;
    return ALL_BLOCK_KINDS.filter((k) => {
      const m = BLOCK_META[k];
      return (
        m.label.toLowerCase().includes(q) ||
        m.hint.toLowerCase().includes(q) ||
        m.arLabel.includes(q) ||
        CATEGORY_META[m.category].label.toLowerCase().includes(q)
      );
    });
  }, [query]);

  return (
    <>
      <SearchField
        fullWidth
        label={isAr ? "بحث في العناصر" : "Search elements"}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={isAr ? "ابحث عن كتلة…" : "Search blocks…"}
      />
      {matchingKinds.length === 0 ? (
        <EmptyHint>{isAr ? "لا توجد نتائج." : "No matches."}</EmptyHint>
      ) : (
        CATEGORY_ORDER.map((cat) => {
          const kinds = matchingKinds.filter((k) => BLOCK_META[k].category === cat);
          if (kinds.length === 0) return null;
          return (
            <div key={cat} className="flex flex-col gap-1.5">
              <div className="flex items-center gap-ctl-row px-1">
                <span className="text-caption font-semibold text-text-faint">
                  {isAr ? CATEGORY_META[cat].arLabel : CATEGORY_META[cat].label}
                </span>
              </div>
              {kinds.map((kind) => {
                const meta = BLOCK_META[kind];
                return (
                  <button /* button-audit-ignore: a block insert tile (draggable card) */
                    key={kind}
                    type="button"
                    onClick={() => onAdd(kind)}
                    /*
                     * Draggable as well as clickable, and both do something
                     * different on purpose: a click appends below whatever is
                     * selected, a drag puts it exactly where it is dropped.
                     */
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.effectAllowed = "copy";
                      e.dataTransfer.setData(BLOCK_DRAG_TYPE, kind);
                      // Firefox refuses to start a drag with no text/plain
                      // payload, whatever else is set.
                      e.dataTransfer.setData("text/plain", meta.label);
                      onDraggingKind(kind);
                    }}
                    onDragEnd={() => onDraggingKind(null)}
                    title={isAr ? "اضغط للإضافة، أو اسحب إلى المكان الذي تريده" : "Click to add below the selection, or drag it onto the page"}
                    className="mk-card flex cursor-grab items-center gap-space-3 rounded-control border border-hairline bg-surface-0 p-space-5 text-start active:cursor-grabbing"
                  >
                    <Icon name={meta.icon} size={18} className="shrink-0 text-text-faint" />
                    <div className="min-w-0 flex-1">
                      <div className="text-body font-semibold text-text">{isAr ? meta.arLabel : meta.label}</div>
                      <div className="mt-0.5 text-caption text-text-faint">{isAr ? meta.arHint : meta.hint}</div>
                    </div>
                    <Icon name="add-circle" size={18} className="shrink-0 text-text-faint" />
                  </button>
                );
              })}
            </div>
          );
        })
      )}
    </>
  );
}
