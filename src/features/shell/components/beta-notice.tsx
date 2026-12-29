"use client";

import { API_ENABLED } from "@/lib/api/client";
import { useLocalPref } from "@/hooks/useLocalPref";
import { IconButton, useUiStrings } from "@/components/ui";

/**
 * The one notice at the top of the platform, in the browser-only build: it is
 * a demo that saves nowhere else. The full app says "Beta" on the logo and
 * shows no banner, as the designer drew it (Stitch b1, c0; 27 Dec 2026).
 *
 * Dismissal is remembered per browser.
 *
 * It speaks the language of the screen it sits on (the kit's language: a
 * brand's pages follow the brand, the rest the account), not the account's
 * alone, or an English brand page opened under an Arabic account showed it
 * in Arabic.
 */
export function BetaNotice() {
  const { isAr } = useUiStrings();
  const [dismissed, dismiss] = useLocalPref("markyos:demo-explained", false);
  if (dismissed || API_ENABLED) return null;
  const message = isAr
    ? "هذه نسخة تجريبية تحفظ التغييرات في هذا المتصفح فقط. المشاركة والدعوات والمدفوعات متاحة في التطبيق الكامل."
    : "This demo saves changes in this browser only. Sharing, invitations and payments are available in the full app.";
  return <aside data-beta-notice className="flex shrink-0 items-center gap-ctl-row bg-info-soft px-space-6 py-space-2 text-caption text-info">
    <span className="flex-1">{message}</span>
    <IconButton icon="times" label={isAr ? "إخفاء الملاحظة" : "Dismiss notice"} onClick={() => dismiss(true)} />
  </aside>;
}
