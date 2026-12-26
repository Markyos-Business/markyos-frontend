"use client";

import type { ReactNode } from "react";
import { AuthLayout, LangToggle, MarkyosLogo } from "@/components/ui";
import { useInterfaceLang } from "@/contexts/useInterfaceLang";
import { ONBOARDING_COPY as c, pick } from "../copy";
import { trackOnboarding } from "../api/onboarding.api";

/**
 * The frame around the wizard (Stitch a5): the logo at the start, the step
 * and the language switch at the end, one card. Signed in, so the language
 * is the account's own and switching it keeps what was typed (spec 12).
 */
export function OnboardingShell({
  title,
  subtitle,
  step,
  screen,
  children,
  footer,
}: {
  title: string;
  subtitle?: ReactNode;
  step: ReactNode;
  screen: "about" | "first";
  children: ReactNode;
  footer?: ReactNode;
}) {
  const { lang, setLang } = useInterfaceLang();
  return (
    <AuthLayout
      title={title}
      subtitle={subtitle}
      step={step}
      footer={footer}
      corner={
        <LangToggle
          value={lang}
          onChange={(next) => {
            if (next !== lang) trackOnboarding("language_switched", { from: lang, to: next, screen });
            setLang(next);
          }}
          label={pick(c.langSwitch, lang)}
          scope="chrome"
        />
      }
      brand={<MarkyosLogo variant="lockup" className="h-7 w-auto" isAr={lang === "ar"} />}
    >
      {children}
    </AuthLayout>
  );
}
