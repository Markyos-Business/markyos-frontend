import { IconButton } from "@/components/ui";
import { BLOCK_META, resolveOptions, useGuidelineViewer } from "@/features/guideline-site";
import type { BuilderPageState } from "../../hooks/use-builder-page";
import { BlockInspector } from "./block-inspector";
import { DesignInspector } from "./design-inspector";

/** The end panel for the selection: an authored block's content, then the design of whatever is selected. */
export function InspectorPanel(b: BuilderPageState) {
  const { ws, isAr, selected, selectedFixedId } = b;
  const hide = isAr ? "إخفاء لوحة التصميم" : "Hide the design panel";
  const v = useGuidelineViewer(ws.slug, b.activePage?.slug);
  const section = v.availableFixed.find((s) => s.id === selectedFixedId);
  const name = selected ? BLOCK_META[selected.kind][isAr ? "arLabel" : "label"] : section?.[isAr ? "arLabel" : "label"];
  return (
    <div
      className={`animate-fade-in flex w-[300px] shrink-0 flex-col overflow-y-auto bg-surface-0 ${
        // Under 1024px it floats over the canvas's end edge, like the tools panel.
        b.compact ? "absolute inset-y-0 end-0 z-20 shadow-edge-pop" : "shadow-[inset_1px_0_0_var(--hairline)] rtl:shadow-[inset_-1px_0_0_var(--hairline)]"
      }`}
    >
      <div className="flex h-11 shrink-0 items-center gap-space-3 border-b border-hairline px-space-6">
        <h2 className="flex-1 text-body font-semibold text-text">{isAr ? "خصائص القسم" : "Section properties"}</h2>
        <span className="min-w-0 truncate text-caption text-text-faint">{name}</span>
        <IconButton icon="angle-double-right" iconSize={16} size="xs" label={hide} title={hide} onClick={() => b.setRightOpen(false)} className="text-text-faint" />
      </div>

      <div className="flex flex-col gap-space-6 p-space-6">
      {selected ? (
        <BlockInspector block={selected} ws={ws} isAr={isAr} onChange={b.onUpdateBlock} />
      ) : (
        <span className="text-caption text-text-faint">
          {isAr
            ? "هذا القسم مبني من بيانات الهوية — عدّله من صفحته الخاصة. ما يمكن ضبطه هنا هو شكله على الموقع: الخلفية، الحشو، العرض والحجم."
            : "This section is built from your brand data — edit that on its own page. What you set here is how it looks on the site: its background, padding, width and scale."}
        </span>
      )}

      <DesignInspector
        isAr={isAr}
        ws={ws}
        style={b.selectedStyle}
        // Only the derived sections have layouts and parts to choose between —
        // an authored block's shape is the block kind you picked.
        sectionId={selectedFixedId}
        options={selectedFixedId ? resolveOptions(selectedFixedId, ws.sectionOptions[selectedFixedId]) : undefined}
        onOptionsChange={b.onOptionsChange}
        view={{ breakpoint: b.breakpoint, dir: b.view.dir, scope: b.scope }}
        onChange={b.onStyleChange}
      />
      </div>
    </div>
  );
}
