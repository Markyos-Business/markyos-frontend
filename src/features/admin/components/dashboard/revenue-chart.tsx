"use client";

import { BarChartCard } from "@/components/ui";
import type { Lang } from "@/types/lang";
import type { AdminStats } from "../../types";
import { money } from "../billing/format";

/** What was collected in each of the last six months, after refunds: payments, never prices times subscribers. */
export function RevenueChart({ months, lang }: { months: NonNullable<AdminStats["revenue"]>["months"]; lang: Lang }) {
  const t = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const total = months.reduce((sum, m) => sum + m.net, 0);
  const amount = (cents: number) => money(cents, "usd", lang);
  const name = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString(lang === "ar" ? "ar-u-nu-latn" : "en-GB", { month: "short" });
  return (
    <BarChartCard
      title={t("Collected revenue", "الإيرادات المحصّلة")}
      as="h2"
      subtitle={t("Last 6 months, after refunds", "آخر 6 أشهر، بعد المبالغ المستردة")}
      // A bar can't go below zero, so a month that refunded more than it took says so in its label.
      data={months.map((m) => ({ label: m.net < 0 ? `${name(m.month)} (${amount(m.net)})` : name(m.month), value: m.net }))}
      formatValue={amount}
      label={t("Collected revenue by month", "الإيرادات المحصّلة حسب الشهر")}
      emptyMessage={t("No payments yet.", "لا مدفوعات بعد.")}
      stats={[
        { label: t("Six months", "ستة أشهر"), value: amount(total) },
        { label: t("Monthly average", "المتوسط الشهري"), value: amount(Math.round(total / Math.max(1, months.length))) },
      ]}
    />
  );
}
