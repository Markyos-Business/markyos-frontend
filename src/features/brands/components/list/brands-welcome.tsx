"use client";

import { DashboardProvider } from "@/components/ui";
import { WelcomeMessage } from "@/features/account";
import type { TeamRole, Workspace } from "@/types";
import type { BRANDS_COPY } from "../../copy";
import type { Lang } from "@/types/lang";
import { nextSetup } from "../../utils/next-setup";

type BrandsWelcomeProps = {
  c: (typeof BRANDS_COPY)["en"];
  lang: Lang;
  reviewer?: boolean;
  brands?: { workspace: Workspace; role?: TeamRole | null }[];
};

/**
 * The welcome above the brands, in the same column as the list below it. It
 * says what to do next: the next setup step of the brand being built, else a
 * line that fits a studio with no brands, or with every brand set up.
 */
export function BrandsWelcome({ c, lang, reviewer = false, brands = [] }: BrandsWelcomeProps) {
  const isAr = lang === "ar";
  const next = reviewer ? null : nextSetup(brands);
  const message = reviewer
    ? isAr ? "هنا العلامات التي شاركها معك فريقها." : "Here are the brands their teams have shared with you."
    : next
      ? <>{c.welcomeNext} <bdi>{next.workspace.name}</bdi>: {isAr ? next.step.arLabel : next.step.label}.</>
      : brands.length ? c.welcomeAllSet : c.welcome;
  return (
    <div className="px-space-6 pt-space-6 pb-space-5 sm:px-space-10 max-w-[1240px] w-full mx-auto">
      <DashboardProvider lang={lang}>
        {/* No buttons: the next step is the page's primary button below. */}
        <WelcomeMessage message={message} />
      </DashboardProvider>
    </div>
  );
}
