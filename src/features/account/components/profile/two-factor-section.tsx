"use client";

import { Badge, Button, FormDialog } from "@/components/ui";
import { PasswordField } from "@/features/auth";
import type { TwoFactorState } from "../../hooks/profile/use-two-factor";
import { useAccountLang } from "../../hooks/shared/use-account-lang";

/** A row of the security card. Two-step sign-in: after the password, a 6-digit code emailed to you. */
export function TwoFactorSection({ twoFactor }: { twoFactor: TwoFactorState }) {
  const { t } = useAccountLang();
  if (!twoFactor.available) return null;
  const { enabled } = twoFactor;
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-space-6 gap-y-space-3">
        <div className="min-w-0 flex-1 basis-48">
          <div className="flex flex-wrap items-center gap-space-3">
            <h3 className="text-body font-semibold text-text">{t("Two-step sign-in", "التحقق بخطوتين")}</h3>
            <Badge tone={enabled ? "success" : "neutral"}>{enabled ? t("On", "مفعّل") : t("Off", "متوقف")}</Badge>
          </div>
          <p className="text-caption text-text-faint">{twoFactor.required
            ? t("Always on for admin and content accounts.", "مفعّل دائمًا لحسابات الإدارة والمحتوى.")
            : enabled
            ? t("Signing in with your password also asks for a code we email you.", "تسجيل الدخول بكلمة المرور يطلب أيضًا رمزًا نرسله إلى بريدك.")
            : t("Add a code we email you to every sign-in with your password, so a stolen password isn't enough.", "أضف رمزًا نرسله إلى بريدك مع كل تسجيل دخول بكلمة المرور، فلا تكفي كلمة مرور مسروقة.")}</p>
        </div>
        {/* Always on for admin and content accounts: nothing to manage. */}
        {!twoFactor.required && (
          <Button variant="secondary" size="sm" onClick={twoFactor.start}>
            {enabled ? t("Manage two-step sign-in", "إدارة التحقق بخطوتين") : t("Turn on two-step sign-in", "تفعيل التحقق بخطوتين")}
          </Button>
        )}
      </div>
      <FormDialog
        open={twoFactor.open}
        title={enabled ? t("Turn off two-step sign-in", "إيقاف التحقق بخطوتين") : t("Turn on two-step sign-in", "تفعيل التحقق بخطوتين")}
        description={t("Enter your password to confirm it's you.", "أدخل كلمة المرور لتأكيد هويتك.")}
        submitLabel={enabled ? t("Turn off", "إيقاف") : t("Turn on", "تفعيل")}
        onClose={twoFactor.close}
        onSubmit={twoFactor.submit}
      >
        <PasswordField
          label={t("Password", "كلمة المرور")}
          value={twoFactor.password}
          onChange={(e) => twoFactor.setPassword(e.target.value)}
          autoComplete="current-password"
          autoFocus
        />
      </FormDialog>
    </>
  );
}
