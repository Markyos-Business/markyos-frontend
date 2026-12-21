"use client";

import { ContentCard, KeyValueList, StatCard, StatGrid } from "@/components/ui";
import { useAdminLang } from "../../hooks/shared/use-admin-lang";
import type { AdminUser } from "../../types";
import { formatDate, relativeTime } from "../../utils/format";
import { LimitsSection } from "./limits-section";
import { UserBrands } from "./user-brands";

type OverviewTabProps = { user: AdminUser; sessionCount: number | null; onChanged: () => void };

/** The account at a glance: counts, its brands and their plans, its details and its limits. */
export function OverviewTab({ user, sessionCount, onChanged }: OverviewTabProps) {
  const { c, lang } = useAdminLang();
  const d = c.detail;
  return (
    <div className="flex flex-col gap-5">
      <StatGrid className="xl:grid-cols-3">
        <StatCard label={d.brandsOwned} value={user.brandsOwned} footnote={d.ownedFootnote} />
        <StatCard label={d.brandsMember} value={user.brandsMember} footnote={d.memberFootnote} />
        <StatCard label={d.sessions} value={sessionCount ?? "—"} footnote={d.sessionsFootnote} loading={sessionCount === null} />
      </StatGrid>

      {/* First: what the account can use (4 Dec 2026, admins couldn't find it). */}
      <UserBrands user={user} onChanged={onChanged} />

      <ContentCard title={d.details}>
        <KeyValueList
          layout="grid"
          items={[
            { label: d.email, value: <span dir="ltr">{user.email}</span> },
            { label: d.type, value: c.types[user.accountType ?? "none"] },
            { label: d.language, value: user.language ? <span dir="ltr">{c.locales[user.language]}</span> : c.filters.followsBrand },
            { label: d.joined, value: formatDate(user.createdAt, lang) },
            {
              label: d.lastSignedIn,
              value: user.lastLoginAt ? `${relativeTime(user.lastLoginAt, lang)} · ${formatDate(user.lastLoginAt, lang)}` : c.table.never,
            },
            { label: d.twoFactor, value: user.twoFactorEnabled ? d.on : d.off },
          ]}
        />
      </ContentCard>

      <LimitsSection user={user} onChanged={onChanged} />
    </div>
  );
}
