"use client";

import { useState } from "react";
import { FormDialog } from "@/components/ui";
import type { BillingActions } from "../../hooks/billing/use-billing-actions";
import { useAdminBillingLang } from "../../hooks/shared/use-admin-lang";
import { validateComp, type CompErrors } from "../../utils/billing";
import { CompTermsFields } from "./comp-terms-fields";

/**
 * Comp a plan for a brand, or give a Freelancer or Studio account its plan
 * free on all its brands: an end date (tomorrow to two years out) and a
 * reason, both required. The server checks both again and makes the plan.
 */
export function CompDialog({ actions }: { actions: BillingActions }) {
  const { b } = useAdminBillingLang();
  const target = actions.compFor;
  const [reason, setReason] = useState("");
  const [expiresOn, setExpiresOn] = useState<string | null>(null);
  const [errors, setErrors] = useState<CompErrors>({});

  const close = () => {
    actions.setCompFor(null);
    setReason("");
    setExpiresOn(null);
    setErrors({});
  };

  return (
    <FormDialog
      open={!!target}
      title={target?.account ? b.comp.account.title(target.account) : target ? b.comp.title(target.name) : b.actions.comp}
      description={target?.account ? b.comp.account.description : b.comp.description}
      submitLabel={target?.account ? b.comp.account.submit : b.comp.submit}
      errorMessage={b.comp.failed}
      onClose={close}
      onSubmit={async () => {
        if (!target) return;
        const found = validateComp({ reason, expiresOn }, new Date());
        setErrors(found);
        if (Object.keys(found).length || !expiresOn) return false;
        const failed = await actions.comp(target, reason, expiresOn);
        if (typeof failed === "string") return failed;
        close();
      }}
    >
      <CompTermsFields
        expiresOn={expiresOn}
        reason={reason}
        errors={errors}
        onExpiresOn={(value) => {
          setExpiresOn(value);
          setErrors((prev) => ({ ...prev, expiresOn: undefined }));
        }}
        onReason={(value) => {
          setReason(value);
          setErrors((prev) => ({ ...prev, reason: undefined }));
        }}
      />
    </FormDialog>
  );
}
