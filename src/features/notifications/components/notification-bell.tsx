"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AppDate, Badge, Button, Icon, Popover, Skeleton } from "@/components/ui";
import { useSession } from "@/contexts/AppContext";
import { useInterfaceLang } from "@/contexts/useInterfaceLang";
import { API_ENABLED } from "@/lib/api/client";
import { notificationHref, notificationText } from "../copy";
import type { NotificationItem } from "../types";
import { useNotifications } from "../hooks/use-notifications";

export function NotificationBell({ isAr: givenIsAr }: { isAr?: boolean }) {
  const session = useSession();
  const { isAr } = useInterfaceLang();
  if (!session || !API_ENABLED) return null;
  return <NotificationCenter key={session.accountId} isAr={givenIsAr ?? isAr} />;
}

/** The bell and its menu (Stitch b1): the latest updates, "Mark all as read", and the way to the full page. */
export function NotificationCenter({ isAr }: { isAr: boolean }) {
  const [open, setOpen] = useState(false);
  const n = useNotifications(open, false);
  const router = useRouter();
  const title = isAr ? "الإشعارات" : "Notifications";
  const label = n.count === null ? title : isAr ? `\u2068${title}\u2069، ${n.count} غير مقروءة` : `${title}, ${n.count} unread`;
  return (
    <span className="relative inline-flex shrink-0">
      <Popover label={label} width={384} look={{ variant: "ghost", size: "md", iconOnly: true }} button={<Icon name="bell" size={20} />}>
        {(close) => (
          <LatestNotifications
            n={n}
            isAr={isAr}
            onOpenChange={setOpen}
            onClose={close}
            onItem={async (item) => {
              if (await n.markOpened(item)) {
                close();
                router.push(notificationHref(item.targetUrl));
              }
            }}
          />
        )}
      </Popover>
      {n.count !== null && n.count > 0 && <span aria-hidden className="pointer-events-none absolute end-2 top-2 size-2 rounded-full bg-accent shadow-ring-status" />}
    </span>
  );
}

type LatestProps = {
  n: ReturnType<typeof useNotifications>;
  isAr: boolean;
  onOpenChange: (open: boolean) => void;
  onClose: () => void;
  onItem: (item: NotificationItem) => void;
};

function LatestNotifications({ n, isAr, onOpenChange, onClose, onItem }: LatestProps) {
  const t = (en: string, ar: string) => (isAr ? ar : en);
  // The menu mounts when it opens: that is when the list loads.
  useEffect(() => {
    onOpenChange(true);
    return () => onOpenChange(false);
  }, [onOpenChange]);
  return (
    <section aria-label={t("Notifications", "الإشعارات")} dir={isAr ? "rtl" : "ltr"} className="flex flex-col">
      <header className="flex items-center justify-between gap-space-3 border-b border-hairline px-space-6 py-space-3">
        <span className="flex items-center gap-space-3">
          <h2 className="text-h5 font-semibold text-text">{t("Notifications", "الإشعارات")}</h2>
          {n.count !== null && n.count > 0 && <Badge>{t(`${n.count} unread`, `${n.count} غير مقروءة`)}</Badge>}
        </span>
        <Button variant="ghost" size="inline" className="text-caption" disabled={n.loading || n.busy || !n.count} onClick={() => void n.markAll()}>{t("Mark all as read", "تحديد الكل كمقروء")}</Button>
      </header>
      {(n.error || n.actionError) && (
        <div role="alert" className="flex items-center justify-between gap-space-3 px-space-6 py-space-5 text-caption text-danger">
          {n.actionError ? t("Could not save your change. Try again.", "تعذر حفظ التغيير. حاول مرة أخرى.") : t("Could not load notifications.", "تعذر تحميل الإشعارات.")}
          {n.error && <Button variant="ghost" size="inline" className="text-caption" onClick={() => void n.reload()}>{t("Retry", "إعادة المحاولة")}</Button>}
        </div>
      )}
      {!n.items ? (
        n.loading && <div aria-busy="true" className="flex flex-col gap-space-5 p-space-6">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-10 w-full rounded-control" />)}</div>
      ) : n.items.length === 0 ? (
        <p role="status" className="px-space-6 py-space-10 text-center text-body text-text-muted">{t("No notifications yet", "لا توجد إشعارات بعد")}</p>
      ) : (
        <ul className="max-h-80 divide-y divide-hairline overflow-y-auto">
          {n.items.map((item) => {
            const copy = notificationText(item, isAr);
            return (
              <li key={item.id}>
                <button /* button-audit-ignore: a row in the notifications menu, opens it */
                  type="button"
                  disabled={n.busy}
                  onClick={() => onItem(item)}
                  className={`mk-nav-item flex w-full cursor-pointer items-start gap-space-3 px-space-6 py-space-5 text-start ${item.readAt ? "" : "bg-canvas"}`}
                >
                  <span role={item.readAt ? undefined : "img"} aria-label={item.readAt ? undefined : t("Unread", "غير مقروء")} className={`mt-space-3 size-2 shrink-0 rounded-full ${item.readAt ? "" : "bg-accent"}`} />
                  <span className="flex min-w-0 flex-col gap-space-1">
                    <span className={`text-pretty text-body ${item.readAt ? "text-text-muted" : "font-semibold text-text"}`}>{copy.title}</span>
                    <span className="text-caption font-semibold text-text-faint">
                      {copy.about && <><bdi>{copy.about}</bdi> · </>}
                      <AppDate value={item.createdAt} format="relative" locale={isAr ? "ar-u-nu-latn" : "en-GB"} />
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <footer className="flex justify-center border-t border-hairline bg-canvas px-space-6 py-space-5">
        <Link /* button-audit-ignore: the menu's footer link */ href="/notifications" onClick={onClose} className="inline-flex items-center gap-space-2 text-body font-semibold text-accent-text">
          {t("See all notifications", "عرض كل الإشعارات")}
          <Icon name="arrow-right" size={16} />
        </Link>
      </footer>
    </section>
  );
}
