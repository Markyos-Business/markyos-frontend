"use client";

import { Section } from "@/components/ui";
import { ACCOUNT_TYPES } from "@/constants/accountTypes";
import type { Account } from "@/types";
import { useAccountLang } from "../../hooks/shared/use-account-lang";

/** Who the account is for, and how to change it. Choosing it the first time is on the profile tab. */
export function OrganisationSection({ account }: { account: Account }) {
  const { t, isAr } = useAccountLang();
  if (account.isAdmin || !account.accountType) return null;
  const type = ACCOUNT_TYPES[account.accountType];
  return (
    <Section title={account.name || account.email}>
      <div className="-mt-space-5 flex flex-col gap-space-3">
        <p className="text-body text-text-muted">
          {t("Account type", "نوع الحساب")}: <span className="font-semibold text-text">{isAr ? type.arLabel : type.label}</span>
        </p>
        <p className="text-caption text-text-faint">{t(
          "Contact your Markyos administrator to request a different account type. Changes require admin approval and do not reprice existing subscriptions.",
          "تواصل مع مسؤول ماركيوس لطلب نوع حساب مختلف. تتطلب التغييرات موافقة المسؤول ولا تعيد تسعير الاشتراكات الحالية.",
        )}</p>
      </div>
    </Section>
  );
}
