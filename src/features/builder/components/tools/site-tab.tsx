"use client";

import { SegmentedControl } from "@/components/ui";
import { useAppActions } from "@/contexts/AppContext";
import { ContrastReport } from "@/features/guideline-site";
import type { Workspace } from "@/types";
import { SITE_MODES } from "../../constants";

/** The ground the client's site is set on, with the contrast it produces right underneath. */
export function SiteTab({ ws, isAr }: { ws: Workspace; isAr: boolean }) {
  const { setSiteMode } = useAppActions();
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-col gap-1.5">
        <span className="px-1 text-caption font-semibold text-text-faint">{isAr ? "وضع المظهر" : "Appearance"}</span>
        <SegmentedControl
          fullWidth
          label={isAr ? "مظهر الموقع" : "Site appearance"}
          options={SITE_MODES.map((m) => ({ value: m.key, label: isAr ? m.ar : m.en }))}
          value={ws.siteMode}
          onChange={(m) => setSiteMode(ws.id, m)}
        />
        <span className="px-1 text-caption text-text-faint">
          {isAr
            ? "«تلقائي» يتبع نظام تصميم القالب المختار — بعض القوالب فاتحة بطبيعتها وبعضها داكن — ويستخدم لونًا باسم Canvas من لوحتك عندما يتوافق معه. هذا يخص موقع العميل فقط — سمة لوحة التحكم منفصلة."
            : "Auto follows the chosen template's design system — some are light systems, some dark — and uses a Canvas swatch from your palette when it agrees. This is the client's site only; your own interface theme is separate."}
        </span>
      </div>

      {/* Switching the ground is the change most likely to break legibility,
          so the consequences sit right under the control that causes them. */}
      <div className="rounded-control border border-hairline bg-canvas p-space-5">
        <ContrastReport ws={ws} isAr={isAr} compact />
      </div>
    </div>
  );
}
