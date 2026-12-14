"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button, EmptyHint, formatDayMonth, Row, Section, Skeleton, useDialog, useToast } from "@/components/ui";
import { useRequest } from "@/hooks/useRequest";
import { api, API_ENABLED, ApiError } from "@/lib/api/client";
import { errorText } from "@/lib/api/errorText";
import { formatMoney } from "@/lib/i18n/format";
import type { Workspace } from "@/types";

type PackKind = "brand_brain" | "mockups";
type Packs = {
  offered: { kind: PackKind; price: number; adds: Record<string, number>; months: number }[];
  owned: { id: string; kind: PackKind; expiresAt: string; left: Record<string, number> }[];
  canBuy: boolean;
  /** Why buying is refused, when it is: "trial" or "plan_required". */
  reason?: string | null;
};

const getPacks = (brandId: string) => api<Packs>(`/brands/${encodeURIComponent(brandId)}/packs/`);
const startPack = (brandId: string, kind: PackKind) =>
  api<{ packId: string; approvalUrl: string }>("/billing/packs/start/", { method: "POST", body: JSON.stringify({ brandId, kind }) });
const capturePack = (brandId: string, packId: string) =>
  api<{ status: string; packs: Packs }>("/billing/packs/capture/", { method: "POST", body: JSON.stringify({ brandId, packId }) });

// One name in both languages (QA 14 Dec 2026): the app calls the assistant
// Nabeeh, and "Brand Brain" waits on its trademark check.
const NAMES: Record<PackKind, { en: string; ar: string }> = {
  brand_brain: { en: "Nabeeh pack", ar: "حزمة نبيه" },
  mockups: { en: "Mockup pack", ar: "حزمة النماذج" },
};

/** Tool names in a pack's line ("100 section drafts · 60 Nabeeh messages"). */
const TOOL_NAMES: Record<string, { en: string; ar: string }> = {
  section_copy: { en: "section drafts", ar: "نصوص أقسام" },
  writing: { en: "writing tasks", ar: "مهام كتابة" },
  expert: { en: "Nabeeh messages", ar: "رسائل نبيه" },
  mockup: { en: "AI mockups", ar: "نماذج عرض" },
};

/** The server's refusals in the reader's language (it answers in English only). */
const REFUSALS: Record<string, { en: string; ar: string }> = {
  not_paid: { en: "PayPal didn't take this payment. Start the purchase again.", ar: "لم يأخذ PayPal هذا الدفع. ابدأ الشراء من جديد." },
  mismatch: { en: "This payment doesn't match the pack, so it wasn't added. Contact support.", ar: "هذا الدفع لا يطابق الحزمة، فلم تُضف. تواصل مع الدعم." },
  amount_mismatch: { en: "The amount paid doesn't match the pack, so it wasn't added. Contact support.", ar: "المبلغ المدفوع لا يطابق الحزمة، فلم تُضف. تواصل مع الدعم." },
  plan_required: { en: "Packs come with a paid plan.", ar: "تتوفر الحزم مع خطة مدفوعة." },
  trial: { en: "Packs come once a plan is paid, after the trial.", ar: "تتوفر الحزم بعد دفع الخطة، بعد التجربة." },
  not_on_plan: { en: "This pack isn't sold on this plan.", ar: "هذه الحزمة غير متاحة في هذه الخطة." },
  not_configured: { en: "Payments aren't available here right now.", ar: "الدفع غير متاح هنا الآن." },
  not_found: { en: "This purchase couldn't be found. If you paid, contact support.", ar: "تعذّر العثور على هذا الشراء. إن دفعت، تواصل مع الدعم." },
  unknown_pack: { en: "This pack isn't sold.", ar: "هذه الحزمة غير متاحة." },
};

function refusal(error: unknown, isAr: boolean, fallback: { en: string; ar: string }) {
  const code = error instanceof ApiError ? (error.data as { code?: unknown } | null)?.code : null;
  const known = typeof code === "string" ? REFUSALS[code] : undefined;
  if (known) return isAr ? known.ar : known.en;
  return errorText(error, isAr ? "ar" : "en", fallback);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Packs (pricing v5.2): extra AI uses bought once through PayPal, used after
 * the month's limit, for 12 months, on a paid plan. The server sets every
 * price and checks the payment; the owner approves it at PayPal and comes
 * back here (`?pack=<id>`), where the payment is captured.
 */
export function PacksSection({ ws, isAr }: { ws: Workspace; isAr: boolean }) {
  const t = (en: string, ar: string) => (isAr ? ar : en);
  const packs = useRequest(() => getPacks(ws.id), ws.id);
  const { confirm } = useDialog();
  const { showToast } = useToast();
  const router = useRouter();
  const params = useSearchParams();
  const [buying, setBuying] = useState<PackKind | null>(null);
  const returned = params.get("pack");
  // Back from PayPal with a pack: its capture is under way from the start.
  const [capturing, setCapturing] = useState(() => Boolean(returned && UUID.test(returned)));
  const handled = useRef(false);

  // Back from PayPal: capture once, then drop the query.
  useEffect(() => {
    if (!returned || handled.current || !API_ENABLED) return;
    handled.current = true;
    const clear = () => router.replace(`/w/${ws.slug}/settings`, { scroll: false });
    if (returned === "cancelled") {
      showToast(t("Payment cancelled. Nothing was charged.", "أُلغي الدفع، ولم يُخصم شيء."), "default");
      clear();
      return;
    }
    if (!UUID.test(returned)) return clear();
    capturePack(ws.id, returned)
      .then(({ status }) => {
        if (status === "paid") showToast(t("Pack added. Its uses start after this month's limit.", "أُضيفت الحزمة، وتُستخدم بعد حد هذا الشهر."), "success");
        else if (status === "pending") showToast(t("PayPal is still processing the payment. The pack is added once it clears.", "ما زال PayPal يعالج الدفع، وتُضاف الحزمة عند اكتماله."));
        else showToast(t("The payment didn't go through. Nothing was charged.", "لم يتم الدفع، ولم يُخصم شيء."), "danger");
        packs.reload();
      })
      .catch((error) => showToast(refusal(error, isAr, { en: "Couldn't add the pack.", ar: "تعذّرت إضافة الحزمة." }), "danger"))
      .finally(() => {
        setCapturing(false);
        clear();
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [returned]);

  if (!API_ENABLED) return null;
  const data = packs.data;
  const money = (cents: number) => formatMoney(cents / 100, "USD", isAr ? "ar" : "en");
  const date = (iso: string) => formatDayMonth(new Date(iso), isAr ? "ar" : "en", true);
  const line = (adds: Record<string, number>) =>
    Object.entries(adds)
      .map(([tool, n]) => `${n} ${t(TOOL_NAMES[tool]?.en ?? tool, TOOL_NAMES[tool]?.ar ?? tool)}`)
      .join(" · ");

  const buy = async (offer: Packs["offered"][number]) => {
    const name = t(NAMES[offer.kind].en, NAMES[offer.kind].ar);
    const ok = await confirm({
      title: t(`Buy the ${name}?`, `شراء ${name}؟`),
      body: t(
        `${money(offer.price)}, paid once through PayPal. Adds ${line(offer.adds)}, used after this month's limit, for ${offer.months} months while the plan is paid.`,
        `${money(offer.price)} تُدفع مرة واحدة عبر PayPal. تضيف ${line(offer.adds)}، تُستخدم بعد حد الشهر، لمدة ${offer.months} شهرًا ما دامت الخطة مدفوعة.`,
      ),
      confirmLabel: t("Continue to PayPal", "المتابعة إلى PayPal"),
      cancelLabel: t("Not now", "ليس الآن"),
      isAr,
    });
    if (!ok) return;
    setBuying(offer.kind);
    try {
      const { approvalUrl } = await startPack(ws.id, offer.kind);
      window.location.assign(approvalUrl);
    } catch (error) {
      setBuying(null);
      showToast(refusal(error, isAr, { en: "Couldn't start the payment.", ar: "تعذّر بدء الدفع." }), "danger");
    }
  };

  return (
    <Section title={t("Packs", "الحزم")} icon="box">
      <p className="text-body text-text-muted">
        {t(
          "Extra AI uses, bought once and used after the month's limit runs out.",
          "استخدامات إضافية للذكاء الاصطناعي تُشترى مرة واحدة، وتُستخدم بعد نفاد حد الشهر.",
        )}
      </p>
      {packs.error ? (
        <EmptyHint>{t("Couldn't load packs.", "تعذّر تحميل الحزم.")}</EmptyHint>
      ) : !data ? (
        <Skeleton className="h-ctl-lg w-full rounded-control" />
      ) : (
        <div className="flex flex-col" data-packs>
          {data.owned.map((p) => (
            <Row
              key={p.id}
              label={t(NAMES[p.kind].en, NAMES[p.kind].ar)}
              hint={t(`Until ${date(p.expiresAt)}`, `حتى ${date(p.expiresAt)}`)}
              right={<span className="text-caption tabular-nums text-text-muted">{t(`Left: ${line(p.left)}`, `المتبقي: ${line(p.left)}`)}</span>}
            />
          ))}
          {data.offered.map((offer) => (
            <Row
              key={offer.kind}
              label={`${t(NAMES[offer.kind].en, NAMES[offer.kind].ar)} · ${money(offer.price)}`}
              hint={t(`${line(offer.adds)}, for ${offer.months} months`, `${line(offer.adds)}، لمدة ${offer.months} شهرًا`)}
              right={
                data.canBuy ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    loading={buying === offer.kind}
                    disabled={buying !== null || capturing}
                    aria-label={t(`Buy the ${NAMES[offer.kind].en}`, `شراء ${NAMES[offer.kind].ar}`)}
                    onClick={() => buy(offer)}
                  >
                    {t("Buy", "شراء")}
                  </Button>
                ) : null
              }
            />
          ))}
          {!data.canBuy && (
            <p className="text-caption text-text-muted">
              {data.reason === "trial"
                ? t("Packs come once a plan is paid, after the trial.", "تتوفر الحزم بعد دفع الخطة، بعد التجربة.")
                : t("Packs come with a paid plan.", "تتوفر الحزم مع خطة مدفوعة.")}
            </p>
          )}
        </div>
      )}
    </Section>
  );
}
