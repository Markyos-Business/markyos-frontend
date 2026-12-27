"use client";

import { Badge, Button, DashboardProvider, Icon } from "@/components/ui";
import { WelcomeMessage } from "@/features/account";
import type { TeamRole, Workspace } from "@/types";
import type { BRANDS_COPY } from "../../copy";
import type { Lang } from "@/types/lang";
import { brandTile } from "@/lib/data/brandSetup";
import { nextSetup } from "../../utils/next-setup";

type BrandsWelcomeProps = {
  c: (typeof BRANDS_COPY)["en"];
  lang: Lang;
  reviewer?: boolean;
  brands?: { workspace: Workspace; role?: TeamRole | null }[];
};

/**
 * Above the brands, in the same column as the list below it. While a brand
 * is half set up it is the recommended next step (Stitch b1): the brand's
 * tile and name, the step, and "Continue setup" as the page's primary button.
 * Otherwise the welcome, with a line that fits a studio with no brands, or
 * with every brand set up, or a reviewer.
 */
export function BrandsWelcome({ c, lang, reviewer = false, brands = [] }: BrandsWelcomeProps) {
  const isAr = lang === "ar";
  const next = reviewer ? null : nextSetup(brands);
  if (next) {
    const step = isAr ? next.step.arLabel : next.step.label;
    return (
      <section aria-label={c.nextStep} className="flex flex-col gap-space-8 rounded-card border border-hairline bg-surface-0 p-space-8 md:flex-row md:items-center">
        <div className="flex min-w-0 flex-1 items-start gap-space-6">
          <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-card border border-hairline bg-canvas text-h5 font-semibold text-text">{brandTile(next.workspace)}</span>
          <div className="flex min-w-0 flex-1 flex-col gap-space-2">
            <span className="flex flex-wrap items-center gap-space-3 text-caption font-semibold text-text">
              {c.nextStep}
              <Badge dot tone="indigo"><bdi>{next.workspace.name}</bdi></Badge>
            </span>
            <h2 className="text-h3 font-semibold text-text">{step}</h2>
            <p className="text-pretty text-body text-text-muted">{c.nextLine(next.done, next.total)}</p>
          </div>
        </div>
          <Button
            variant="primary"
            size="lg"
            iconEnd={<Icon name="arrow-right" size={16} />}
            href={next.step.href}
            aria-label={c.continueSetupLabel(next.workspace.name, next.done, next.total, step)}
          >
            {c.continueSetup(next.done, next.total)}
          </Button>
      </section>
    );
  }
  const message = reviewer
    ? isAr ? "هنا العلامات التي شاركها معك فريقها." : "Here are the brands their teams have shared with you."
    : brands.length ? c.welcomeAllSet : c.welcome;
  return (
    <DashboardProvider lang={lang}>
      <WelcomeMessage message={message} />
    </DashboardProvider>
  );
}
