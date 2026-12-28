"use client";

import { Badge, Button, Icon } from "@/components/ui";
import { useSyncStatus } from "@/contexts/useSyncStatus";

/**
 * Whether the brand's edits are on the server, as a pill beside the
 * breadcrumb (Stitch c7). Nothing in the browser-only build, where there is
 * no server to wait for.
 */
export function SyncBadge({ isAr }: { isAr: boolean }) {
  const { status, retry } = useSyncStatus();
  if (status === "idle") return null;
  const failed = status === "failed";
  const saving = status === "pending" || status === "saving";
  const text = failed ? (isAr ? "تعذّر الحفظ" : "Couldn't save") : saving ? (isAr ? "جارٍ الحفظ…" : "Saving…") : isAr ? "تم الحفظ" : "Saved";
  return (
    <span role="status" className="flex items-center gap-ctl-row" data-sync={status}>
      <Badge tone={failed ? "danger" : saving ? "neutral" : "success"} icon={<Icon name={failed ? "exclamation-circle" : saving ? "sync" : "cloud-check"} size={14} />}>
        {text}
      </Badge>
      {failed && <Button size="sm" variant="ghost" onClick={retry}>{isAr ? "إعادة المحاولة" : "Retry"}</Button>}
    </span>
  );
}
