"use client";

import { Button, FormDialog } from "@/components/ui";
import { InputField } from "@/components/ui";
import { PasswordField } from "@/features/auth";
import type { Account } from "@/types";
import type { DeleteAccountState } from "../../hooks/profile/use-delete-account";
import { useAccountLang } from "../../hooks/shared/use-account-lang";

type DeleteAccountSectionProps = { account: Account; deletion: DeleteAccountState };

/** The way out: delete the account and everything it owns, now. */
export function DeleteAccountSection({ account, deletion }: DeleteAccountSectionProps) {
  const { ownedCount, people } = deletion;
  const { t, isAr } = useAccountLang();
  return (
    <section className="flex flex-wrap items-center justify-between gap-space-6 rounded-card border border-danger/30 bg-danger-soft/30 p-space-8">
      <div className="min-w-0 flex-1 basis-64">
        <h2 className="text-h4 font-semibold text-danger">{t("Delete your account", "حذف الحساب نهائيًا")}</h2>
        <p className="text-body text-text-muted">{t("Deletes your account and the brands you own straight away. It can't be undone.", "يحذف حسابك والبراندات التي تملكها فورًا، ولا يمكن التراجع عنه.")}</p>
      </div>
      <Button variant="secondary" className="border border-danger text-danger!" onClick={deletion.start}>
        {t("Delete account", "حذف الحساب")}
      </Button>
      <FormDialog
        open={deletion.open}
        title={t("Delete your account?", "حذف حسابك؟")}
        description={
          <ul className="flex list-disc flex-col gap-space-2 ps-space-6">
            <li>
              {ownedCount === 0
                ? t("You don’t own any brands.", "لا تملك أي براند.")
                : isAr
                  ? (ownedCount === 1 ? "يُحذف البراند الذي تملكه، مع كل ما فيه." : `تُحذف ${ownedCount} براندات تملكها، مع كل ما فيها.`)
                  : `${ownedCount} brand${ownedCount === 1 ? "" : "s"} you own ${ownedCount === 1 ? "is" : "are"} deleted, with everything in ${ownedCount === 1 ? "it" : "them"}.`}
            </li>
            {people > 0 && (
              <li>
                {isAr ? `يفقد ${people} ${people === 1 ? "شخص" : "أشخاص"} الوصول إليها.` : `${people} ${people === 1 ? "person loses" : "people lose"} access to them.`}
              </li>
            )}
            <li>{t("You’re taken off every brand you’re on as a team member.", "تُزال من كل براند أنت عضو في فريقه.")}</li>
            <li>{t("This can’t be undone.", "لا يمكن التراجع عن هذا.")}</li>
          </ul>
        }
        submitLabel={t("Delete account", "حذف الحساب")}
        onClose={deletion.close}
        onSubmit={deletion.submit}
      >
        {deletion.hasPassword ? (
          <PasswordField
            label={t("Enter your password to confirm", "أدخل كلمة المرور للتأكيد")}
            value={deletion.proof}
            onChange={(e) => deletion.setProof(e.target.value)}
            autoComplete="current-password"
            autoFocus
          />
        ) : (
          <InputField
            label={isAr ? `اكتب ${account.email} للتأكيد` : `Type ${account.email} to confirm`}
            type="email"
            dir="ltr"
            value={deletion.proof}
            onChange={(e) => deletion.setProof(e.target.value)}
            autoFocus
          />
        )}
      </FormDialog>
    </section>
  );
}
