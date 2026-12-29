"use client";

import { Icon } from "@/components/ui";
import { useAppActions } from "@/contexts/AppContext";
import { LogoSlot, SlotKind, Workspace } from "@/types";

const SLOT_META: Record<SlotKind, { label: string; arLabel: string }> = {
  arabic: { label: "Arabic lockup", arLabel: "الشعار العربي" },
  latin: { label: "Latin lockup", arLabel: "الشعار اللاتيني" },
  symbol: { label: "Symbol / mark", arLabel: "الرمز" },
};

export function ClearspacePanel({
  workspace,
  selected,
}: {
  workspace: Workspace;
  selected: SlotKind;
}) {
  const { updateLogoSlot, uiLang } = useAppActions();
  const slot: LogoSlot = workspace.logo[selected];
  const isAr = uiLang(workspace) === "ar";

  if (slot.phase !== "attached") {
    return (
      <div className="flex shrink-0 items-center gap-space-4 rounded-card border border-hairline bg-canvas p-space-8 text-body text-text-muted">
        <Icon name="info-circle" size={18} />
        {isAr ? "أرفق شعارًا لترى دليل الهامش الآمن والأحجام الدنيا." : "Attach a lockup to see its clearspace guide and minimum sizes."}
      </div>
    );
  }

  const height = slot.height ?? 0;
  const csPx = Math.round(height * slot.clearspaceMultiplier);
  const minDigital = Math.max(16, Math.round(height * 0.084));
  const minPrintMm = Math.round(((minDigital / 72) * 25.4) * 10) / 10;
  const name = isAr ? SLOT_META[selected].arLabel : SLOT_META[selected].label;
  const times = `${slot.clearspaceMultiplier.toFixed(2).replace(/0$/, "")}×`;

  return (
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-space-8 rounded-card border border-hairline bg-canvas p-space-8">
      <div className="flex min-w-0 flex-1 basis-72 flex-col gap-space-1">
        <h3 className="text-h5 font-semibold text-text">{isAr ? "منطقة الأمان حول" : "Clear space around the"} <bdi>{name}</bdi></h3>
        <p className="text-pretty text-body text-text-muted">
          {height > 0 && (isAr
            ? <>الحد الأدنى للمسافة الحرة <bdi dir="ltr">{csPx}px</bdi> على جميع الجهات بالحجم الأصلي. </>
            : <>Keep at least {csPx}px free on every side at native size. </>)}
          {isAr
            ? <>أصغر حجم: <bdi dir="ltr">{minDigital}px</bdi> على الشاشة، و<bdi dir="ltr">{minPrintMm}mm</bdi> في الطباعة.</>
            : <>Smallest size: {minDigital}px on screen, {minPrintMm}mm in print.</>}
        </p>
      </div>
      <div className="flex items-center gap-space-6">
        <span dir="ltr" className="font-mono text-caption tabular-nums text-text">{times}</span>
        <input
          type="range"
          // The heading and the figure aren't attached to the slider, so it says both itself.
          aria-label={`${isAr ? "الهامش الآمن" : "Clearspace"} — ${name}`}
          aria-valuetext={times}
          min={0.25}
          max={1}
          step={0.05}
          value={slot.clearspaceMultiplier}
          onChange={(e) => updateLogoSlot(workspace.id, selected, { clearspaceMultiplier: parseFloat(e.target.value) })}
          className="w-32 accent-[var(--accent)]"
        />
      </div>
    </div>
  );
}
