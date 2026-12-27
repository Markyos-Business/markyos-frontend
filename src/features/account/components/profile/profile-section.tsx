"use client";

import { useRef } from "react";

import { Avatar, Button } from "@/components/ui";
import { InputField } from "@/components/ui";
import { initialsFor } from "@/lib/utils";
import type { Account } from "@/types";
import { API_ENABLED } from "@/lib/api/client";
import type { AvatarState } from "../../hooks/profile/use-avatar";
import type { ProfileDetailsState } from "../../hooks/profile/use-profile-details";
import { useAccountLang } from "../../hooks/shared/use-account-lang";

type ProfileSectionProps = { account: Account; details: ProfileDetailsState; avatar: AvatarState };

/** Who you are: photo, name and the email you sign in with. */
export function ProfileSection({ account, details, avatar }: ProfileSectionProps) {
  const fileInput = useRef<HTMLInputElement>(null);
  const { t } = useAccountLang();
  return (
    <section className="flex flex-col gap-space-8 rounded-card border border-hairline bg-card p-space-8">
      <div className="flex flex-wrap items-center justify-between gap-space-6">
        <div className="flex min-w-0 items-center gap-space-6">
          <Avatar initials={initialsFor(account.name || account.email)} src={account.avatarUrl} size={64} tone="accent" />
          <div className="flex min-w-0 flex-col gap-space-1">
            <h2 dir="auto" className="bidi-auto truncate text-h4 font-semibold text-text">{account.name || account.email}</h2>
            {/* A photo needs somewhere to keep it: the server. */}
            {API_ENABLED && (
              <div className="flex items-center gap-space-3 text-caption">
                <input
                  ref={fileInput}
                  type="file"
                  accept={avatar.accept}
                  className="sr-only"
                  tabIndex={-1}
                  aria-hidden
                  onChange={(e) => {
                    avatar.onPick(e.target.files?.[0]);
                    // Cleared, so choosing the same file again still counts.
                    e.target.value = "";
                  }}
                />
                <Button variant="ghost" size="inline" onClick={() => fileInput.current?.click()} disabled={avatar.busy}>
                  {account.avatarUrl ? t("Change photo", "تغيير الصورة") : t("Upload photo", "رفع صورة")}
                </Button>
                {account.avatarUrl && (
                  <>
                    <span aria-hidden className="text-text-faint">·</span>
                    <Button variant="ghost" size="inline" className="text-danger!" onClick={avatar.remove} disabled={avatar.busy}>
                      {t("Remove", "إزالة")}
                    </Button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
        <Button variant="primary" wide disabledReason={details.changed ? undefined : t("Nothing to save yet.", "لا تغييرات لحفظها بعد.")} onClick={() => void details.save()}>
          {t("Save profile", "حفظ الملف الشخصي")}
        </Button>
      </div>

      <div className="mk-quiet-fields grid gap-space-6 sm:grid-cols-2">
        <InputField
          label={t("Full name", "الاسم الكامل")}
          value={details.name}
          dir="auto"
          onChange={(e) => details.setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") void details.save();
            if (e.key === "Escape") details.resetName();
          }}
          placeholder={t("Your name", "اسمك")}
        />
        <InputField
          label={t("Email", "البريد الإلكتروني")}
          type="email"
          value={details.email}
          dir="ltr"
          error={details.emailError}
          onChange={(e) => details.setEmail(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") void details.save();
            if (e.key === "Escape") details.resetEmail();
          }}
          placeholder="you@studio.com"
          hint={
            details.pendingEmail
              ? undefined
              : t("Changing your email is confirmed by a message to the new address.", "يتطلب تغيير البريد الإلكتروني تأكيدًا عبر رسالة تُرسل إلى العنوان الجديد.")
          }
        />
      </div>

      {details.pendingEmail && (
        <div className="flex flex-wrap items-center justify-between gap-ctl-row rounded-widget bg-surface-sunken px-space-6 py-space-4 shadow-edge-soft">
          <p className="text-caption text-text-muted">
            {t("Waiting for confirmation:", "بانتظار التأكيد:")}{" "}
            <span dir="ltr" className="font-semibold text-text">
              {details.pendingEmail}
            </span>
            . {t("Until then you sign in with", "حتى ذلك الحين تسجّل الدخول بـ")} <span dir="ltr">{account.email}</span>.
          </p>
          <div className="flex shrink-0 items-center gap-ctl-row">
            <Button type="button" variant="secondary" size="sm" onClick={details.resendPending}>
              {t("Resend", "إعادة الإرسال")}
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={details.cancelPending}>
              {t("Cancel", "إلغاء")}
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
