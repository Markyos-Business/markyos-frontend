"use client";

import { useState } from "react";
import { SHOW_CUSTOM_DOMAINS } from "@/lib/domains/enabled";
import { AlertBanner, Badge, Button, formatDayMonth, Icon, Modal, SegmentedControl, Skeleton, useUiStrings } from "@/components/ui";
import { formatMoney } from "@/lib/i18n/format";
import { useApp, useSession } from "@/contexts/AppContext";
import { roleOn } from "@/lib/data/access";
import type { BillingInterval, Workspace } from "@/types";
import { billingCopy } from "../copy";
import { useCheckoutAnswer } from "../hooks/use-launch-price";
import { usePlans } from "../hooks/use-plans";
import { usePromoCode } from "../hooks/use-promo-code";
import type { UpgradeReason } from "../types";
import { carriesAccountPlan } from "../utils/billing-state";
import { promoPriceLine } from "../utils/promo";
import { CheckoutFlow } from "./checkout-flow";
import { PromoCodeField } from "./promo-code-field";

/**
 * The one upgrade modal (billing epic 2.4): every paywall moment opens it
 * with the reason, which only changes the words. The price is the server's
 * for the owner's account type; only the brand's owner can subscribe.
 */
export function UpgradeModal({
  ws,
  reason,
  count = 1,
  startsAt,
  freeSite,
  initialCode,
  onClose,
  onDone,
}: {
  ws: Workspace;
  reason: UpgradeReason;
  count?: number;
  /** For resume: when the server says the first charge lands (ms). */
  startsAt?: number | null;
  /** For free_site: the brand the server says holds the account's free site. */
  freeSite?: string | null;
  /** A promo code to start with, from a `?code=` link; still checked by the server on Apply. */
  initialCode?: string | null;
  onClose: () => void;
  onDone?: () => void;
}) {
  const { isAr } = useUiStrings();
  const copy = billingCopy(isAr);
  const plans = usePlans();
  const words = copy.reason[reason];
  const owner = roleOn(ws, useSession()) === "owner";
  const type = ws.ownerAccountType ? plans?.types[ws.ownerAccountType] : undefined;
  const resume = reason === "resume";
  // A cancelled plan is still paid to its end, so resuming is done when the new subscription is.
  const [resumed, setResumed] = useState(false);
  const subscribed = resume ? resumed : ws.billing?.plan === "subscription";
  // A resumed plan starts at the full price (plan §1), so it takes no code.
  const promo = usePromoCode(ws.id, resume ? null : initialCode);
  // Pricing v5.2: Freelancer and Studio plans cover the account; yearly is
  // offered where the server sells it. A resume keeps what it had.
  const account = type?.scope === "account";
  const yearly = Boolean(type?.yearlyOnSale && type.yearly) && !resume;
  const [chosen, setChosen] = useState<BillingInterval>("month");
  const interval: BillingInterval = resume ? (ws.billing?.interval ?? "month") : yearly ? chosen : "month";
  const answer = useCheckoutAnswer(ws);
  const offer = answer.offer;
  // The server would refuse this checkout: the account's plan doesn't cover
  // this brand, or a plan or payment is already running (review AM4).
  const blocked = !resume && !subscribed && (answer.overAllowance || !answer.subscribe);
  const { myWorkspaces } = useApp();
  const home = blocked ? myWorkspaces.find((w) => carriesAccountPlan(w.billing) && w.ownerAccountId === ws.ownerAccountId) : undefined;
  const lang = isAr ? "ar" : "en";
  const money = (cents: number) => formatMoney(cents / 100, plans?.currency.toUpperCase() ?? "USD", lang);
  const v = copy.v52;
  // The offer is monthly, for a first purchase, and gives way to a code.
  const offered = !resume && interval === "month" && !promo.terms ? offer : null;
  const listPrice = type && interval === "year" && type.yearly ? type.yearly : type?.monthly;
  const limits = type?.limits;
  const title = account && (reason === "billing" || reason === "brand_limit") ? v.subscribeTitle : words.title;
  const body =
    account && (reason === "publish" || reason === "badge" || reason === "editor")
      ? v.accountReason[reason](ws.name)
      : account && reason === "billing"
      ? v.subscribeBody(limits?.brands ?? null)
      : account && reason === "brand_limit"
        ? v.limitBody(ws.name, limits?.brands ?? null, count)
        : reason === "brand_limit" && count > 1
          ? copy.manyFree(count, ws.name)
          : undefined;
  const date = startsAt ? formatDayMonth(new Date(startsAt), isAr ? "ar" : "en", true) : undefined;

  const done = () => {
    onClose();
    onDone?.();
  };
  // The plan's main AI limits, the guide password and (where the plan has
  // one) the custom domain, from the server's numbers (ticket 14 Dec 2026).
  const ai = ws.ownerAccountType ? plans?.ai?.[ws.ownerAccountType] : undefined;
  const aiTools: ("expert" | "section_copy" | "mockup" | "quick_check" | "ask")[] =
    ws.ownerAccountType === "company" ? ["quick_check", "ask", "expert"] : ["expert", "section_copy", "mockup"];
  const aiLines = aiTools.flatMap((tool) => (typeof ai?.[tool] === "number" && ai[tool]! > 0 ? [copy.includes.ai(tool, ai[tool]!)] : []));
  const domainLine = SHOW_CUSTOM_DOMAINS && ws.ownerAccountType !== "freelancer" ? [copy.includes.domain(account)] : [];
  const extras = [...aiLines, copy.includes.password, ...domainLine];
  const includes = account
    ? [
        v.includesBrands(limits?.brands ?? null),
        ...(limits?.editors ? [v.includesSeats(limits.editors + 1)] : []),
        copy.includes.publish,
        copy.includes.badge,
        ...extras,
      ]
    : [copy.includes.publish, copy.includes.badge, copy.includes.editors, copy.includes.brands, ...extras];

  return (
    <Modal
      onClose={onClose}
      title={title}
      description={body ?? words.body(ws.name, date, freeSite)}
      size="sm"
      footer={
        subscribed ? (
          <Button onClick={done}>{words.done}</Button>
        ) : (
          <Button variant="secondary" onClick={onClose}>{copy.close}</Button>
        )
      }
    >
      <div className="flex flex-col gap-space-6">
        {type && plans && (
          <div className="flex flex-col gap-space-3">
            {yearly && !subscribed && !blocked && (
              <SegmentedControl
                label={v.interval}
                options={[
                  { value: "month", label: v.month },
                  { value: "year", label: v.year },
                ]}
                value={interval}
                onChange={(next) => {
                  setChosen(next);
                  // Codes are monthly: leaving one applied would show a price checkout refuses.
                  if (next === "year") promo.remove();
                }}
              />
            )}
            {offered && plans.launchOffer && (
              <span>
                <Badge tone="accent">{v.offer(plans.launchOffer.percentOff)}</Badge>
              </span>
            )}
            <p className="text-title text-text" data-upgrade-price>
              {promo.terms
                ? promoPriceLine(promo.terms, lang)
                : offered
                  ? v.offerLine(money(offered.amount), offered.months, money(offered.regularAmount))
                  : account || interval === "year"
                    ? v.price(money(listPrice ?? type.monthly), interval, account)
                    : copy.price(money(type.monthly))}
            </p>
            <p className="text-caption text-text-muted">{interval === "year" ? v.termsYear : copy.terms}</p>
            {owner && !resume && !subscribed && !blocked && interval === "month" && <PromoCodeField promo={promo} copy={copy} isAr={isAr} />}
            {owner && !resume && !subscribed && interval === "year" && <p className="text-caption text-text-muted">{v.codeMonthly}</p>}
          </div>
        )}
        <div className="flex flex-col gap-space-3">
          <p className="text-label text-text-muted">{copy.includes.title}</p>
          <ul className="flex flex-col gap-space-2">
            {includes.map((line) => (
              <li key={line} className="flex items-center gap-space-3 text-body text-text">
                <Icon name="check" size={16} className="shrink-0 text-success" />
                {line}
              </li>
            ))}
          </ul>
        </div>
        {!owner ? (
          <p className="text-body text-text-muted">{copy.notOwner}</p>
        ) : answer.loading && !resume && !subscribed ? (
          <Skeleton className="h-ctl-lg w-full rounded-control" />
        ) : blocked ? (
          <div className="flex flex-col gap-space-4" data-upgrade-blocked>
            <AlertBanner tone="info" message={answer.overAllowance ? v.over(ws.name) : v.blocked} />
            {home && (
              <Button variant="secondary" href={`/w/${home.slug}/settings?tab=billing`}>
                {v.coveredManage}
              </Button>
            )}
          </div>
        ) : (
          <CheckoutFlow
            ws={ws}
            isAr={isAr}
            copy={copy}
            mode={resume ? "resume" : "subscribe"}
            code={interval === "month" ? (promo.terms?.code ?? null) : null}
            interval={interval}
            onCodeRefused={promo.refused}
            onActive={resume ? () => setResumed(true) : undefined}
          />
        )}
      </div>
    </Modal>
  );
}
