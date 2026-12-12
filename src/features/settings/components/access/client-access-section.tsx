"use client";

import { useAccountCopy } from "@/contexts/useAccountCopy";
import { useAppActions } from "@/contexts/AppContext";
import { Button, CopyButton, Icon, Row, Section, Switch } from "@/components/ui";
import { InputField } from "@/components/ui";
import type { Workspace } from "@/types";
import { randomPassword } from "../../utils/random";

/** The password in front of the client link, and the link itself. */
export function ClientAccessSection({ ws, clientLink, isAr }: { ws: Workspace; clientLink: string; isAr: boolean }) {
  const t = (en: string, ar: string) => (isAr ? ar : en);
  const copy = useAccountCopy(isAr);
  const { toggleClientPassword, setClientPassword } = useAppActions();
  const { password, passwordEnabled, passwordSet } = ws.clientAccess;
  // Stored only as a hash: once saved it can't be shown again, only replaced.
  const hidden = !password && !!passwordSet;
  // Company Free: no new password. One set while it was paid keeps working,
  // and the owner can still switch it off.
  const locked = !!ws.companyFree;
  return (
    <Section title={copy.accessTitle} icon="lock">
      {(!locked || passwordEnabled) && <Row
        label={t("Password-protect this guideline", "حماية الدليل بكلمة مرور")}
        hint={t("People enter this password before opening the shared guideline.", "يُدخل من يفتح الدليل المشترك كلمة المرور هذه.")}
        right={<Switch label={t("Password-protect this guideline", "حماية الدليل بكلمة مرور")} checked={passwordEnabled} onToggle={() => toggleClientPassword(ws.id, !passwordEnabled)} />}
      />}
      {passwordEnabled && !locked && (
        <div className="mk-field-row">
          <InputField
            label={t("Password", "كلمة المرور")}
            value={password}
            onChange={(e) => setClientPassword(ws.id, e.target.value)}
            placeholder={hidden ? t("Type a new one to replace it", "اكتب كلمة جديدة لاستبدالها") : t("Set a password", "عيّن كلمة مرور")}
            hint={
              hidden
                ? t("A password is set. It's stored securely, so it can't be shown again; copy a new one when you set it.", "كلمة المرور معيّنة، وهي محفوظة بأمان فلا يمكن عرضها مجددًا؛ انسخ الجديدة عند تعيينها.")
                : password
                  ? t("Copy it now: once saved, it can't be shown again.", "انسخها الآن، فبعد الحفظ لا يمكن عرضها مجددًا.")
                  : undefined
            }
          />
          {/* Shown in the clear while it's being set — the studio reads it out
              to a client — so it gets a Copy, like the client link below. */}
          <CopyButton
            variant="secondary"
            size="md"
            text={password}
            disabled={!password}
            label={t("Copy", "نسخ")}
            copiedLabel={t("Copied", "تم النسخ")}
            copiedMessage={t("Password copied.", "تم نسخ كلمة المرور.")}
            failedMessage={t("Couldn't copy. Select it and copy it by hand.", "تعذّر النسخ. حدّده وانسخه يدويًا.")}
            className="shrink-0"
          />
          <Button variant="secondary" onClick={() => setClientPassword(ws.id, randomPassword())} title={t("Replace it with a new random one", "استبدلها بأخرى عشوائية")} className="shrink-0 shadow-edge">
            {t("Generate", "توليد")}
          </Button>
        </div>
      )}
      <div className="mk-surface flex items-center gap-ctl-row rounded-lg bg-surface-2 px-3.5 py-3">
        <Icon name="link" size={17} className="text-accent-text" />
        <span
          // The full link in a title: this truncates on a narrow window, and a
          // URL you can only read most of is a URL you cannot check.
          title={clientLink}
          dir="ltr"
          className="min-w-0 flex-1 truncate font-mono text-[12px] text-text-secondary"
        >
          {clientLink}
        </span>
        <CopyButton
          variant="ghost"
          text={clientLink}
          label={t("Copy", "نسخ")}
          copiedLabel={t("Copied", "تم النسخ")}
          copiedMessage={t("Client link copied.", "تم نسخ رابط العميل.")}
          failedMessage={t("Couldn't copy. Select it and copy it by hand.", "تعذّر النسخ. حدّده وانسخه يدويًا.")}
          className="shrink-0"
        />
      </div>
    </Section>
  );
}
