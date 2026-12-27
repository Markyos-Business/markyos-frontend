"use client";

import { useAppActions } from "@/contexts/AppContext";
import { AlertBanner, Button, Icon, Row, Section, Skeleton, useToast } from "@/components/ui";
import { API_ENABLED } from "@/lib/api/client";
import { formatRelative } from "@/lib/utils";
import type { Account } from "@/types";
import type { MySessionsState } from "../../hooks/profile/use-my-sessions";
import { useAccountLang } from "../../hooks/shared/use-account-lang";

type SessionSectionProps = { account: Account; sessions: MySessionsState };

/** Every browser you're signed in on: end one, or all the others. */
export function SessionSection({ account, sessions }: SessionSectionProps) {
  const { logout } = useAppActions();
  const { showToast } = useToast();
  const { t, isAr } = useAccountLang();
  const signOutHere = () => {
    logout();
    showToast(t("Signed out.", "تم تسجيل الخروج."));
  };

  // The browser-only build has one session: this tab's.
  if (!API_ENABLED) {
    return (
      <Section title={t("Session", "الجلسة")}>
        <Row
          label={t("Signed in", "مسجّل الدخول")}
          hint={
            isAr
              ? `منذ آخر تسجيل دخول في هذا المتصفح${account.createdAt ? ` · أُنشئ الحساب ${formatRelative(account.createdAt)}` : ""}.`
              : `Since this browser last authenticated${account.createdAt ? ` · account created ${formatRelative(account.createdAt)}` : ""}.`
          }
          right={
            <Button variant="secondary" size="sm" icon={<Icon name="sign-out-alt" size={16} />} onClick={signOutHere}>
              {t("Sign out", "تسجيل الخروج")}
            </Button>
          }
        />
      </Section>
    );
  }

  const rows = sessions.data ?? [];
  return (
    <Section
      title={rows.length ? t(`Active sessions (${rows.length})`, `الجلسات النشطة (${rows.length})`) : t("Active sessions", "الجلسات النشطة")}
      right={
        sessions.others > 0 ? (
          <Button variant="ghost" size="inline" className="text-caption text-danger!" onClick={sessions.signOutOthers}>
            {t("Sign out of other browsers", "تسجيل الخروج من كل الأجهزة الأخرى")}
          </Button>
        ) : undefined
      }
    >
      {sessions.error ? (
        <AlertBanner message={sessions.error} action={<Button size="sm" variant="secondary" onClick={sessions.reload}>{t("Try again", "إعادة المحاولة")}</Button>} />
      ) : sessions.loading && !rows.length ? (
        <Skeleton className="h-12 w-full rounded-lg" />
      ) : (
        <ul aria-label={t("Signed-in browsers", "المتصفحات المسجّلة")} className="divide-y divide-hairline">
          {rows.map((s) => (
            <li key={s.id} className="flex items-center gap-space-3 py-2.5">
              <Icon name={s.mobile ? "mobile" : "laptop"} size={16} className="shrink-0 text-text-faint" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-body font-semibold text-text">
                  {sessions.deviceName(s)}
                  {s.ip && <> · <bdi dir="ltr">{s.ip}</bdi></>}
                </div>
                {s.current ? (
                  <div className="text-caption text-success">{t("This browser · active now", "هذا المتصفح · نشط الآن")}</div>
                ) : (
                  <div className="text-caption tabular-nums text-text-faint">{t("Last active", "آخر نشاط")} {formatRelative(Date.parse(s.lastSeenAt))}</div>
                )}
              </div>
              {/* This browser signs out from the sidebar's Log out. */}
              {!s.current && (
                <Button variant="secondary" size="sm" className="text-danger!" aria-label={t(`Sign out ${sessions.deviceName(s)}`, `إنهاء جلسة \u2068${sessions.deviceName(s)}\u2069`)} onClick={() => void sessions.signOut(s)}>
                  {t("Sign out", "إنهاء الجلسة")}
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
