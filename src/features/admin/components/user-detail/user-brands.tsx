"use client";

import { AlertBanner, Badge, Button, ContentCard, DataTable, EmptyState, Icon, Tag } from "@/components/ui";
import type { DataColumn } from "@/components/ui";
import { useBillingActions } from "../../hooks/billing/use-billing-actions";
import { useAdminBillingLang, useAdminLang } from "../../hooks/shared/use-admin-lang";
import { useAdminUserBrands } from "../../hooks/user-detail/use-admin-user-brands";
import type { AdminUser, AdminUserBrand } from "../../types";
import { formatDate, relativeTime } from "../../utils/format";
import { CompDialog } from "../billing/comp-dialog";

type PlanKind = AdminUserBrand["plan"]["kind"];

const PLAN_LABEL: Record<PlanKind, { en: string; ar: string }> = {
  free: { en: "Free", ar: "مجانية" },
  trial: { en: "Trial", ar: "تجربة" },
  subscription: { en: "Paid", ar: "مدفوعة" },
  pass: { en: "Pass", ar: "اشتراك لمرة واحدة" },
  comp: { en: "Comped", ar: "مُهداة" },
};
const PLAN_TONE: Record<PlanKind, "neutral" | "accent" | "success" | "warning"> = {
  free: "neutral",
  trial: "warning",
  subscription: "success",
  pass: "success",
  comp: "accent",
};

/**
 * The account's brands and the plan each is on (4 Dec 2026: admins couldn't
 * find where to give a plan). An owned brand gets a free plan, or has it
 * ended, from its ⋯; the server decides everything about the plan.
 */
export function UserBrands({ user, onChanged }: { user: AdminUser; onChanged: () => void }) {
  const { c, lang, isAr } = useAdminLang();
  const brands = useAdminUserBrands(user.id);
  const { b } = useAdminBillingLang();
  const t = (en: string, ar: string) => (isAr ? ar : en);
  const billing = useBillingActions(() => {
    brands.reload();
    onChanged();
  });
  // An existing Freelancer or Studio account without an account plan, and
  // none of its own brands on a comp: its plan free on them (the server
  // checks it all again). Brands they only work on don't count.
  const type = user.accountType;
  const owned = (brands.data ?? []).filter((r) => r.role === "owner");
  const canGive =
    (type === "studio" || type === "freelancer") &&
    user.isActive &&
    !user.isAdmin &&
    !user.freePlan &&
    !!brands.data &&
    !owned.some((r) => r.plan.viaAccount || r.plan.compId);
  const columns: DataColumn<AdminUserBrand>[] = [
    { key: "name", header: c.detail.brand, cell: (r) => <span dir="auto" className="font-semibold text-text">{r.name}</span>, sortValue: (r) => r.name },
    {
      key: "plan",
      header: t("Plan", "الخطة"),
      cell: (r) => (
        <span className="flex flex-wrap items-center gap-space-3">
          <Badge tone={PLAN_TONE[r.plan.kind]}>{PLAN_LABEL[r.plan.kind][isAr ? "ar" : "en"]}</Badge>
          {r.plan.until && <span className="text-caption text-text-muted">{t("until", "حتى")} {formatDate(r.plan.until, lang)}</span>}
          {r.plan.viaAccount && <span className="text-caption text-text-muted">{t("account plan", "خطة الحساب")}</span>}
        </span>
      ),
      sortValue: (r) => r.plan.kind,
    },
    { key: "stage", header: c.detail.stage, cell: (r) => c.stages[r.stage || "none"] ?? r.stage, sortValue: (r) => r.stage },
    {
      key: "role",
      header: c.table.role,
      cell: (r) => <Tag tone={r.role === "owner" ? "primary" : "neutral"}>{c.detail.brandRoles[r.role] ?? r.role}</Tag>,
      sortValue: (r) => r.role,
    },
    {
      key: "updated",
      header: c.detail.updated,
      cell: (r) => <span className="text-text-muted">{relativeTime(r.updatedAt, lang)}</span>,
      sortValue: (r) => r.updatedAt,
    },
  ];
  return (
    <>
      {/* Given with the invitation, waiting for their first brand to start on. */}
      {user.freePlan && (
        <AlertBanner
          tone="info"
          actionPlacement="below"
          message={b.endComp.waiting(c.types[user.accountType ?? "none"], formatDate(user.freePlan.until, lang))}
          action={
            <Button variant="secondary" size="sm" loading={billing.ending === user.id} onClick={() => void billing.endWaiting(user.id)}>
              {b.endComp.confirm}
            </Button>
          }
        />
      )}
      <ContentCard
        title={t("Plan and brands", "الخطة والبراندات")}
        flush
        controls={
          canGive && type ? (
            <Button variant="secondary" size="sm" icon={<Icon name="star" size={16} />} onClick={() => billing.setCompFor({ id: user.id, name: user.name, account: c.types[type] })}>
              {b.comp.account.action}
            </Button>
          ) : undefined
        }
        footer={
          <p className="text-caption text-text-muted" data-plan-help>
            {t(
              "Comp a plan for a brand this account owns (a free paid plan, with an end date), or end it, from the brand's ⋯. Give free plan covers a Freelancer or Studio account's brands, as many as its plan allows. The account type (Freelancer, Studio, Company) is changed with Change account type above.",
              "أهدِ خطة لبراند يملكه هذا الحساب (خطة مدفوعة مجانًا حتى تاريخ تختاره)، أو أنهِها، من قائمة ⋯ الخاصة بالبراند. ويشمل «إهداء الخطة مجانًا» براندات حساب المستقل أو الاستوديو بقدر ما تسمح خطته. ويُغيَّر نوع الحساب (مستقل، استوديو، شركة) من «تغيير نوع الحساب» في الأعلى.",
            )}
          </p>
        }
      >
        <DataTable
          label={t("Plan and brands", "الخطة والبراندات")}
          itemLabel={c.detail.brands}
          columns={columns}
          rows={brands.data ?? undefined}
          getRowId={(r) => r.id}
          getRowLabel={(r) => r.name}
          loading={brands.loading}
          error={brands.error}
          onRetry={brands.reload}
          empty={<EmptyState icon="swatchbook" title={c.detail.noBrandsTitle} description={c.detail.noBrandsBody} />}
          stickyHeader={false}
          rowActions={(r) => {
            // A plan is the owner's brand's: only owned brands are given or lose one here.
            if (r.role !== "owner") return [];
            if (r.plan.compId) {
              const compId = r.plan.compId;
              return [{ label: b.actions.endComp, icon: "times", tone: "danger", onSelect: () => void billing.end({ id: compId, brand: { id: r.id, name: r.name, slug: r.slug } }, r.plan.viaAccount) }];
            }
            // A brand with its own paid plan can't be comped (the server refuses), so it isn't offered.
            if ((r.plan.kind === "subscription" || r.plan.kind === "pass") && !r.plan.viaAccount) return [];
            return [{ label: b.actions.comp, icon: "star", onSelect: () => billing.setCompFor({ id: r.id, name: r.name }) }];
          }}
        />
        <CompDialog actions={billing} />
      </ContentCard>
    </>
  );
}
