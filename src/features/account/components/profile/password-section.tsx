"use client";

import type { ReactNode } from "react";
import { AlertBanner, Button, Row, Section } from "@/components/ui";
import { API_ENABLED } from "@/lib/api/client";
import type { Account } from "@/types";
import type { ChangePasswordState } from "../../hooks/profile/use-change-password";
import { useAccountLang } from "../../hooks/shared/use-account-lang";

/**
 * Password and security in one card (Stitch b12). The password changes by an
 * emailed link; `children` is the two-step row under it.
 */
export function PasswordSection({ account, password, children }: { account: Account; password: ChangePasswordState; children?: ReactNode }) {
  const { t } = useAccountLang();
  return (
    <Section title={t("Password and security", "كلمة المرور والأمان")}>
      <Row
        label={t("Change password", "تغيير كلمة المرور")}
        hint={API_ENABLED ? t(
          `We email a secure link to ${account.email} to set a new one. Other sessions are then signed out.`,
          `نرسل رابطًا آمنًا إلى \u2068${account.email}\u2069 لتعيين كلمة مرور جديدة، ثم تُسجّل بقية الجلسات خروجها.`,
        ) : t(
          "Password emails aren't sent in the demo.",
          "لا تُرسل رسائل كلمة المرور في العرض التجريبي.",
        )}
        right={
          <Button variant="secondary" size="sm" onClick={password.sendLink} disabled={!API_ENABLED || password.busy || password.cooldown > 0}
            // Busy and cooldown already say why in the label; the demo build has no server to send the link.
            disabledReason={!API_ENABLED ? t("Password links need the live app, not the demo", "روابط كلمة المرور تعمل في التطبيق الفعلي لا في النسخة التجريبية") : undefined}>
            {password.busy ? t("Sending…", "جارٍ الإرسال…") : password.cooldown > 0 ? t(
              `Resend in ${password.cooldown}s`, `إعادة الإرسال بعد ${password.cooldown}ث`,
            ) : password.sentTo ? t("Resend email", "إعادة إرسال البريد") : account.hasPassword === false ? t("Send a link to set a password", "إرسال رابط تعيين كلمة المرور") : t("Send password link", "إرسال رابط تغيير كلمة المرور")}
          </Button>
        }
      />
      <AlertBanner message={password.error} />
      <AlertBanner tone="success" message={password.sentTo ? t(
        `Check ${password.sentTo} for your password link. If it hasn't arrived, check spam or resend after the countdown. Your password stays unchanged until you use the link.`,
        `تحقق من ${password.sentTo} للوصول إلى رابط كلمة المرور. إذا لم يصلك، تحقق من البريد غير المرغوب فيه أو أعد الإرسال بعد انتهاء العد التنازلي. ستبقى كلمة مرورك دون تغيير حتى تستخدم الرابط.`,
      ) : undefined} />
      {children && <div className="border-t border-hairline pt-space-6">{children}</div>}
    </Section>
  );
}
