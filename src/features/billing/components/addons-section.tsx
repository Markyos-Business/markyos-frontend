"use client";

import { useState } from "react";
import { PayPalButtons, PayPalScriptProvider } from "@paypal/react-paypal-js";
import { AlertBanner, Badge, Button, formatDayMonth, Icon, LinkButton, Modal, NumberField, Section, Skeleton, useDialog, useToast } from "@/components/ui";
import { api } from "@/lib/api/client";
import { formatMoney } from "@/lib/i18n/format";
import type { Workspace } from "@/types";
import { addOnCopy, type AddOnCopy } from "../addon-copy";
import { cancelAddOn, changeAddOn, fetchBrandBilling, startAddOn } from "../api/billing.api";
import { billingErrorText } from "../hooks/use-plan-actions";
import { usePlans } from "../hooks/use-plans";
import type { AddOn, AddOnKind, BrandBillingAnswer } from "../types";
import { paypalClient } from "../utils/paypal-client";

const ENV_CLIENT_ID = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;
/** After approval, how often and how long the page is read again for PayPal's answer. */
const POLL_MS = 3000;
const POLL_TIMES = 20;

/**
 * Add-ons on the brand's Billing tab (pricing v5.2): what each adds, how
 * many units count now, and buying, changing or cancelling them. The server
 * says what may be done (`actions`) and every number; the app only asks.
 */
export function AddOnsSection({ ws, isAr, addons, onPage }: { ws: Workspace; isAr: boolean; addons: AddOn[]; onPage: (page?: BrandBillingAnswer) => void }) {
  const c = addOnCopy(isAr);
  const [adding, setAdding] = useState<AddOn | null>(null);
  const [cancelling, setCancelling] = useState<AddOnKind | null>(null);
  const [changing, setChanging] = useState<AddOn | null>(null);
  const { confirm } = useDialog();
  const { showToast } = useToast();
  const lang = isAr ? "ar" : "en";
  const date = (ms: number | null) => (ms ? formatDayMonth(new Date(ms), lang, true) : null);
  if (!addons.length) return null;

  const cancel = async (addon: AddOn) => {
    const name = c.names[addon.kind];
    const ok = await confirm({
      title: c.cancelAsk(name),
      body: c.cancelAskBody(date(addon.nextChargeAt)),
      confirmLabel: c.cancel,
      cancelLabel: c.keep,
      tone: "danger",
      isAr,
    });
    if (!ok) return;
    setCancelling(addon.kind);
    try {
      const { page } = await cancelAddOn(ws.id, addon.kind);
      showToast(c.cancelled, "success");
      onPage(page);
    } catch (error) {
      showToast(billingErrorText(error, isAr, { en: addOnCopy(false).failed, ar: addOnCopy(true).failed }), "danger");
    } finally {
      setCancelling(null);
    }
  };

  return (
    <Section title={c.title} icon="layer-group">
      <p className="text-body text-text-muted">{c.description}</p>
      <div className="flex flex-col gap-space-6">
        {addons.map((addon) => (
          <AddOnRow
            key={addon.kind}
            addon={addon}
            c={c}
            isAr={isAr}
            date={date}
            onAdd={() => setAdding(addon)}
            onChange={() => setChanging(addon)}
            onCancel={() => void cancel(addon)}
            cancelling={cancelling === addon.kind}
          />
        ))}
      </div>
      {adding && (
        <AddOnBuyModal
          ws={ws}
          isAr={isAr}
          addon={adding}
          onClose={() => setAdding(null)}
          onDone={() => {
            setAdding(null);
            onPage();
          }}
        />
      )}
      {changing && (
        <AddOnChangeModal
          ws={ws}
          isAr={isAr}
          addon={changing}
          onClose={() => setChanging(null)}
          onPage={(page) => {
            onPage(page);
          }}
        />
      )}
    </Section>
  );
}

function AddOnRow({
  addon,
  c,
  isAr,
  date,
  onAdd,
  onChange,
  onCancel,
  cancelling = false,
}: {
  addon: AddOn;
  c: AddOnCopy;
  isAr: boolean;
  date: (ms: number | null) => string | null;
  onAdd: () => void;
  onChange: () => void;
  onCancel: () => void;
  cancelling?: boolean;
}) {
  const plans = usePlans();
  const money = (cents: number) => formatMoney(cents / 100, plans?.currency.toUpperCase() ?? "USD", isAr ? "ar" : "en");
  const live = addon.quantity > 0;
  const next = addon.nextChargeAt ? date(addon.nextChargeAt) : null;
  return (
    <div className="flex flex-col gap-space-3" data-addon={addon.kind}>
      <div className="flex flex-wrap items-center justify-between gap-space-3">
        <div className="flex min-w-0 flex-col gap-space-1">
          <span className="text-body font-semibold text-text">{c.names[addon.kind]}</span>
          <span className="text-caption text-text-muted">
            {c.each[addon.kind](addon.adds)} · <span className="tabular-nums">{c.unitPrice(money(addon.unitPrice))}</span>
          </span>
        </div>
        <Badge tone={addon.units > 0 ? "success" : "neutral"}>{addon.units > 0 ? c.counting(addon.kind, addon.units, addon.adds) : c.none}</Badge>
      </div>
      {addon.pendingQuantity !== null && <p className="text-caption text-text-muted">{c.pending(addon.pendingQuantity)}</p>}
      {live && addon.cancelledAt === null && addon.quantity > (addon.paidQuantity ?? addon.quantity) && (
        <p className="text-caption text-text-muted">{c.unpaid(addon.quantity - (addon.paidQuantity ?? addon.quantity))}</p>
      )}
      {addon.cancelledAt !== null && live && <p className="text-caption text-text-muted">{c.cancelledUntil(next)}</p>}
      {addon.cancelledAt === null && next && <p className="text-caption text-text-muted tabular-nums">{c.nextCharge(next)}</p>}
      {!addon.onSale && !live && <p className="text-caption text-text-muted">{c.notOnSale}</p>}
      {addon.onSale && !live && !addon.actions.buy && <p className="text-caption text-text-muted">{c.needsPlan}</p>}
      {(addon.actions.buy || addon.actions.change || addon.actions.cancel) && (
        <div className="flex flex-wrap gap-ctl-row">
          {addon.actions.buy && (
            <Button size="sm" variant="secondary" icon={<Icon name="plus" size={16} />} onClick={onAdd}>
              {c.add}
            </Button>
          )}
          {addon.actions.change && (
            <Button size="sm" variant="secondary" onClick={onChange}>
              {c.change}
            </Button>
          )}
          {addon.actions.cancel && (
            <Button size="sm" variant="ghost" onClick={onCancel} loading={cancelling}>
              {c.cancel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function UnitsField({ addon, c, value, onChange, isAr }: { addon: AddOn; c: AddOnCopy; value: number; onChange: (n: number) => void; isAr: boolean }) {
  const plans = usePlans();
  const money = (cents: number) => formatMoney(cents / 100, plans?.currency.toUpperCase() ?? "USD", isAr ? "ar" : "en");
  return (
    <div className="flex flex-col gap-space-3">
      <NumberField
        label={c.units}
        value={value}
        min={1}
        max={addon.maxUnits}
        onChange={(n) => onChange(Math.min(addon.maxUnits, Math.max(1, n ?? 1)))}
        hint={c.counting(addon.kind, value, addon.adds)}
      />
      {/* The server's unit price for the units chosen; PayPal bills the same. */}
      <p className="text-title text-text tabular-nums" data-addon-total>
        {c.total(money(addon.unitPrice * value))}
      </p>
    </div>
  );
}

type BuyState = "idle" | "confirming" | "active" | "slow" | "refused";

function AddOnBuyModal({ ws, isAr, addon, onClose, onDone }: { ws: Workspace; isAr: boolean; addon: AddOn; onClose: () => void; onDone: () => void }) {
  const c = addOnCopy(isAr);
  const [units, setUnits] = useState(1);
  const [state, setState] = useState<BuyState>("idle");
  const { showToast } = useToast();
  const client = paypalClient(usePlans(), ENV_CLIENT_ID);

  // The add-on's own status, from the server's page: never the plan's.
  const settled = (page: BrandBillingAnswer) => page.addons?.find((a) => a.kind === addon.kind)?.status ?? "none";
  const wait = async () => {
    for (let i = 0; i < POLL_TIMES; i++) {
      await new Promise((resolve) => window.setTimeout(resolve, POLL_MS));
      try {
        const status = settled(await fetchBrandBilling(ws.id));
        if (status === "active") return setState("active");
        // Refused, and possibly already cancelled at PayPal by the time we read it.
        if (["refused", "cancelled", "expired"].includes(status)) return setState("refused");
      } catch {
        /* a blip: read again */
      }
    }
    setState("slow");
  };
  const approved = async (subscriptionId: string) => {
    setState("confirming");
    try {
      const answer = await api<{ status: string }>("/billing/paypal/confirm/", { method: "POST", body: { brandId: ws.id, subscriptionId } });
      if (answer.status === "active") return setState("active");
    } catch {
      // A refusal is recorded before it's raised: the page says which.
    }
    await wait();
  };

  const body = (() => {
    if (state === "confirming")
      return (
        <p role="status" className="flex items-center gap-space-3 text-body text-text">
          <Icon name="clock" size={16} className="text-accent-text" />
          {c.confirming}
        </p>
      );
    if (state === "active") return <AlertBanner tone="success" message={c.added} />;
    if (state === "slow") return <AlertBanner tone="info" message={c.slow} />;
    if (state === "refused") return <AlertBanner tone="danger" message={c.refused} />;
    if (client.state === "waiting") return <Skeleton className="h-ctl-md w-full rounded-control" />;
    if (client.state === "unavailable") return <p className="text-body text-text-muted">{c.failed}</p>;
    return (
      <PayPalScriptProvider options={{ clientId: client.clientId, vault: true, intent: "subscription", components: "buttons", locale: isAr ? "ar_SA" : "en_US" }}>
        <PayPalButtons
          fundingSource="paypal"
          style={{ layout: "horizontal", shape: "rect", color: "blue", label: "subscribe", height: 40, tagline: false }}
          forceReRender={[units]}
          createSubscription={async () => {
            try {
              // The server makes the subscription for these units; the button approves it.
              const { subscriptionId } = await startAddOn(ws.id, addon.kind, units);
              return subscriptionId;
            } catch (error) {
              showToast(billingErrorText(error, isAr, { en: addOnCopy(false).failed, ar: addOnCopy(true).failed }), "danger");
              throw error;
            }
          }}
          onApprove={async (data) => {
            if (data.subscriptionID) await approved(data.subscriptionID);
          }}
        />
      </PayPalScriptProvider>
    );
  })();

  // Once PayPal has the approval, closing reloads the page whatever the outcome.
  const finished = state !== "idle";
  return (
    <Modal
      onClose={finished ? onDone : onClose}
      title={c.addTitle(c.names[addon.kind])}
      description={c.each[addon.kind](addon.adds)}
      size="sm"
      footer={
        <Button variant="secondary" onClick={finished ? onDone : onClose}>
          {c.close}
        </Button>
      }
    >
      <div className="flex flex-col gap-space-6">
        {state === "idle" && <UnitsField addon={addon} c={c} value={units} onChange={setUnits} isAr={isAr} />}
        {body}
      </div>
    </Modal>
  );
}

function AddOnChangeModal({ ws, isAr, addon, onClose, onPage }: { ws: Workspace; isAr: boolean; addon: AddOn; onClose: () => void; onPage: (page?: BrandBillingAnswer) => void }) {
  const c = addOnCopy(isAr);
  const [units, setUnits] = useState(addon.pendingQuantity ?? addon.quantity);
  const [busy, setBusy] = useState(false);
  const [approval, setApproval] = useState<string | null>(null);
  const { showToast } = useToast();

  const save = async () => {
    setBusy(true);
    try {
      const { approvalUrl, page } = await changeAddOn(ws.id, addon.kind, units);
      onPage(page);
      if (approvalUrl) setApproval(approvalUrl);
      else {
        showToast(c.changed, "success");
        onClose();
      }
    } catch (error) {
      showToast(billingErrorText(error, isAr, { en: addOnCopy(false).failed, ar: addOnCopy(true).failed }), "danger");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      onClose={onClose}
      title={c.changeTitle(c.names[addon.kind])}
      description={c.changeBody}
      size="sm"
      footer={
        approval ? (
          <Button variant="secondary" onClick={onClose}>
            {c.close}
          </Button>
        ) : (
          <>
            <Button variant="secondary" onClick={onClose} disabled={busy}>
              {c.close}
            </Button>
            <Button variant="primary" onClick={() => void save()} loading={busy} disabled={units === addon.quantity && addon.pendingQuantity === null}>
              {c.save}
            </Button>
          </>
        )
      }
    >
      {approval ? (
        <AlertBanner
          tone="info"
          title={c.approveTitle}
          message={c.approveBody}
          actionPlacement="below"
          action={
            <LinkButton variant="primary" size="sm" href={approval} external>
              {c.approve}
            </LinkButton>
          }
        />
      ) : (
        <UnitsField addon={addon} c={c} value={units} onChange={setUnits} isAr={isAr} />
      )}
    </Modal>
  );
}
