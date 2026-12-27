"use client";

import { plural } from "@/lib/i18n/plural";
import { BrandPlanOptions } from "./brand-plan-options";
import Link from "next/link";
import { AlertBanner, Badge, Button, EmptyHint, formatDate, Icon, Row, Section, Stagger, StatTile } from "@/components/ui";
import { useCurrentAccount } from "@/contexts/AppContext";
import { ACCOUNT_TYPES, accountTypeOf } from "@/constants/accountTypes";
import { useState } from "react";
import { billingCopy, hasPlan, STATUS_TONE, statusOf, STILL_BILLING, useLimits, usePlans, useUpgrade } from "@/features/billing";
import { Workspace } from "@/types";
import { formatRelative } from "@/lib/utils";
import { lookup, planTable } from "../../utils/billing";
import { useAccountLang } from "../../hooks/shared/use-account-lang";

/**
 * Everything this account is actually paying for.
 *
 * Billing is per brand in this product — a Project Pass unlocks one guideline,
 * a subscription belongs to one brand — so the view is the list of
 * brands with what each one is on, not an invented invoice history. Nothing
 * plans confirmed by the backend, and a brand without a plan says so.
 */
export function BillingPanel({ workspaces }: { workspaces: Workspace[] }) {
  const account = useCurrentAccount();
  const plans = usePlans();
  // Freelancer and Studio plans cover the account (pricing v5.2). Until the
  // plans arrive, and on an older server, a plan belongs to each brand.
  return plans?.types[accountTypeOf(account)].scope === "account" ? (
    <AccountPlanPanel workspaces={workspaces} />
  ) : (
    <BrandPlansPanel workspaces={workspaces} />
  );
}

/**
 * The one plan of a builder account: what it covers and where it is managed.
 * No totals are added up here: what PayPal charges (an offer, a code, a
 * yearly price) is on the Billing tab of the brand that carries the plan.
 */
function AccountPlanPanel({ workspaces }: { workspaces: Workspace[] }) {
  const account = useCurrentAccount();
  const type = ACCOUNT_TYPES[accountTypeOf(account)];
  const { isAr } = useAccountLang();
  const upgrade = useUpgrade();
  const copy = billingCopy(isAr);
  const v = copy.v52;
  const [now] = useState(() => Date.now());
  const owned = workspaces.filter((w) => w.ownerAccountId === account?.id);
  // The brand that carries the account plan. A comp, a Pass or a brand's own
  // plan isn't the account plan, and a covered brand only rides on it (review AM3).
  const carrier = owned.find((w) => w.billing.scope === "account" && hasPlan(w.billing) && !w.billing.coveredBy);
  const covered = owned.filter((w) => w.billing.coveredBy);
  const onPlan = carrier ? [carrier, ...covered] : covered;
  const hasAccountPlan = onPlan.length > 0;
  // Plans bought before account plans (scope "brand"), each still on its own brand (review M1).
  const own = owned.filter((w) => !onPlan.includes(w) && hasPlan(w.billing));
  // Where it's managed: the carrier, else a brand whose own subscription can still be acted on.
  const home = carrier ?? owned.find((w) => w.billing.subscriptionStatus && !w.billing.coveredBy);
  // While a subscription can still charge, the server refuses a second checkout.
  const billingStill = owned.some((w) => STILL_BILLING.includes(w.billing.subscriptionStatus ?? ""));
  const status = carrier ? statusOf(carrier.billing, null, now) : hasAccountPlan ? "active" : own.length ? statusOf(own[0].billing, null, now) : "none";
  const trial = owned.find((w) => w.billing.plan === "trial")?.billing.paidUntil;
  const date = (ms: number) => formatDate(new Date(ms), "short", isAr ? "ar" : "en-GB");
  const name = copy.tab.planName(isAr ? type.arLabel : type.label);
  const first = owned[0];
  /** What one brand is on: the account plan, or a plan of its own. */
  const labelOf = (w: Workspace) =>
    w.billing.coveredBy || w === carrier
      ? w.billing.coveredBy ? v.covered : name
      : w.billing.provider === "comp"
        ? copy.tab.compName
        : w.billing.plan === "pass"
          ? copy.tab.pass
          : hasPlan(w.billing)
            ? v.ownPlan
            : w.billing.plan === "trial"
              ? v.trial
              : copy.tab.noPlan;
  return (
    <>
      {trial && !hasAccountPlan && <AlertBanner tone="info" title={v.trialTitle} message={v.trialBody(date(trial))} />}
      <section data-account-plan className="flex flex-wrap items-center justify-between gap-space-6 rounded-card border border-hairline bg-card p-space-8">
        <div className="flex min-w-0 flex-1 basis-64 flex-col gap-space-1">
          <div className="flex flex-wrap items-center gap-space-3">
            <h2 className="text-h4 font-semibold text-text">{hasAccountPlan ? name : own.length ? v.ownPlans : trial ? v.trial : copy.tab.noPlan}</h2>
            {/* On a trial the title already says so; "No plan" beside it would argue. */}
            {!(trial && status === "none") && <Badge tone={STATUS_TONE[status]}>{copy.tab.statuses[status]}</Badge>}
          </div>
          <p className="text-body tabular-nums text-text-muted">{hasAccountPlan ? v.accountCovers(onPlan.length, owned.length) : own.length ? v.ownPlansHint(own.length) : v.accountNone}</p>
        </div>
        <div className="flex flex-wrap gap-ctl-row">
          {home && (
            <Button variant={hasAccountPlan ? "primary" : "secondary"} wide href={`/w/${home.slug}/settings?tab=billing`}>
              {v.manage}
            </Button>
          )}
          {!hasAccountPlan && !own.length && !billingStill && first && (
            <Button variant="primary" wide onClick={() => upgrade.open({ ws: first, reason: "billing" })}>
              {v.subscribeTitle}
            </Button>
          )}
        </div>
      </section>
      <Section title={isAr ? `حالة الخطط حسب العلامة التجارية (${owned.length})` : `Plans by brand (${owned.length})`}>
        {owned.length === 0 ? (
          <EmptyHint>{isAr ? "لا توجد علامات بعد." : "No brands yet."}</EmptyHint>
        ) : (
          <ul className="divide-y divide-hairline">
            {owned.map((w) => (
              <li key={w.id} className="flex items-center justify-between gap-space-6 py-2.5">
                <div className="min-w-0">
                  <Link /* button-audit-ignore: the brand's name, a text link to its billing */ href={`/w/${w.slug}/settings?tab=billing`} dir="auto" className="mk-tap bidi-auto block truncate text-body font-semibold text-text">{w.name}</Link>
                  <span className="block text-caption text-text-faint">{labelOf(w)}</span>
                </div>
                {/* The line under the name already says trial, or no plan. */}
                {statusOf(w.billing, null, now) !== "none" && <Badge tone={STATUS_TONE[statusOf(w.billing, null, now)]}>{copy.tab.statuses[statusOf(w.billing, null, now)]}</Badge>}
              </li>
            ))}
          </ul>
        )}
      </Section>
    </>
  );
}

/** A plan per brand: a company's brands, and any account on an older server. */
function BrandPlansPanel({ workspaces }: { workspaces: Workspace[] }) {
  const account = useCurrentAccount();
  const type = ACCOUNT_TYPES[accountTypeOf(account)];
  const limits = useLimits(account).type;
  const { t, isAr } = useAccountLang();
  const v = billingCopy(isAr).v52;
  const table = planTable(type);
  // No amounts here: a yearly plan, the launch offer or a code changes what
  // PayPal charges, and only each brand's Billing tab has it (review AM6).
  const intervalOf = (w: Workspace) => (w.billing.plan !== "subscription" ? null : w.billing.interval === "year" ? v.year : v.month);
  const labelOf = (plan: string) => (isAr ? lookup(table, plan).arLabel : lookup(table, plan).label);
  const paid = workspaces.filter((w) => hasPlan(w.billing));
  const subscriptions = workspaces.filter((w) => w.billing.plan === "subscription");

  return (
    <>
      <p className="text-body text-text-muted">{isAr ? `حد الحساب: ${limits.brands ?? "غير محدود"} علامة. الخطط المدفوعة تخص كل علامة، ولا تغيّر هذا الحد.` : `Account brand limit: ${limits.brands ?? "unlimited"}. Paid plans apply per brand and do not change this limit.`}</p>
      <div className="flex flex-col gap-space-5">{workspaces.map(ws => <BrandPlanOptions key={ws.id} ws={ws} typeLabel={isAr ? type.arLabel : type.label} isAr={isAr} />)}</div>
      <Section title={t("Subscription", "الاشتراك")}>
        {subscriptions.length ? (
          <Row
            label={isAr ? `${subscriptions.length} خطة مفعّلة` : `${subscriptions.length} active brand plan${subscriptions.length === 1 ? "" : "s"}`}
            hint={v.chargedOnTab}
            right={<Badge tone="success">{t("Active", "مفعّلة")}</Badge>}
          />
        ) : (
          <Row
            label={t("No subscription", "لا يوجد اشتراك")}
            hint={t("Subscribe a brand to its monthly plan above, with PayPal.", "اشترك لعلامة في خطتها الشهرية أعلاه عبر PayPal.")}
            right={<Badge tone="neutral">{t("None", "لا شيء")}</Badge>}
          />
        )}

        <Stagger className="grid grid-cols-1 gap-space-4">
          <StatTile value={String(paid.length)} label={isAr
            ? plural("ar", workspaces.length, { one: "مدفوعة من علامة واحدة", two: "مدفوعة من علامتين", few: "مدفوعة من {n} علامات", other: "مدفوعة من {n} علامة" })
            : plural("en", workspaces.length, { one: "Paid of {n} brand", other: "Paid of {n} brands" })} />
        </Stagger>
      </Section>

      <Section title={t("Payments by brand", "المدفوعات حسب العلامة")}>
        {workspaces.length === 0 ? (
          <EmptyHint>{t("No brands yet.", "لا توجد علامات بعد.")}</EmptyHint>
        ) : (
          <div className="flex flex-col">
            {workspaces.map((w, i) => {
              const interval = intervalOf(w);
              return (
                <div
                  key={w.id}
                  className={`flex flex-wrap items-center gap-space-4 py-space-4 ${i > 0 ? "shadow-rule-t" : ""}`}
                >
                  <Link /* button-audit-ignore: the brand's name, a text link in its billing row */
                    href={`/w/${w.slug}/overview`}
                    dir="auto"
                    className="mk-tap bidi-auto w-full sm:w-auto sm:flex-1 min-w-0 truncate text-body font-semibold"
                  >
                    {w.name}
                  </Link>
                  <span className="text-caption w-30 shrink-0 text-text-muted">
                    {w.billing.purchasedAt ? formatRelative(w.billing.purchasedAt) : "—"}
                  </span>
                  <span className={`text-caption font-semibold w-17.5 shrink-0 text-end ${interval ? "text-text" : "text-text-faint"}`}>
                    {interval ?? "—"}
                  </span>
                  <span className="w-27.5 shrink-0 flex justify-end">
                    <Badge tone={hasPlan(w.billing) ? "accent" : "neutral"}>{labelOf(w.billing.plan)}</Badge>
                  </span>
                </div>
              );
            })}
          </div>
        )}
        {/* Receipts live with the processor that issued them. Reprinting them
            here would mean inventing them, since this build has no record of
            what PayPal actually charged. */}
        <p className="text-caption flex items-start gap-space-3 text-text-faint">
          <Icon name="info-circle" size={16} className="shrink-0" />
          {t(
            "PayPal sends a receipt to your email for every payment. This page shows what each brand is on, not a copy of those receipts.",
            "يرسل PayPal إيصالًا إلى بريدك عن كل دفعة. تعرض هذه الصفحة خطة كل علامة، لا نسخة من تلك الإيصالات."
          )}
        </p>
      </Section>
    </>
  );
}

