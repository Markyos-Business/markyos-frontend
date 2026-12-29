"use client";

import { useState } from "react";
import { Button, Icon } from "@/components/ui";
import { DownloadPanel } from "@/features/guideline-site";
import type { Workspace } from "@/types";

/** The identity's files in one place, from the top bar of every Visual identity tab (Stitch c10). */
export function DownloadAssetsButton({ ws, isAr }: { ws: Workspace; isAr: boolean }) {
  const [open, setOpen] = useState(false);
  const ready = Object.values(ws.logo).some((slot) => slot.phase === "attached");
  return (
    <>
      <Button
        variant="secondary"
        icon={<Icon name="download" size={16} />}
        onClick={() => setOpen(true)}
        disabledReason={ready ? undefined : isAr ? "أضف شعارًا قبل تنزيل الملفات" : "Add a logo before downloading files"}
      >
        {isAr ? "تنزيل الملفات" : "Download assets"}
      </Button>
      {open && <DownloadPanel workspace={ws} isAr={isAr} onClose={() => setOpen(false)} />}
    </>
  );
}
