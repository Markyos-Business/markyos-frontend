"use client";

import { useState } from "react";
import { Button, formatDate, useUiStrings } from "@/components/ui";
import { useCurrentAccount } from "@/contexts/AppContext";

const DAY = 86_400_000;

/** Whole days left, counting today's part as a day (never 0 while it runs). */
export function trialDaysLeft(endsAt: number, now = Date.now()) {
  return Math.max(1, Math.ceil((endsAt - now) / DAY));
}

/**
 * The trial bar: every account on its 14-day trial sees the days left, under
 * the beta notice. The trial starts by itself at sign-up, so there is nothing
 * to switch on; the bar says so, and goes once a plan pays or the trial ends
 * (the server sends `trialEndsAt` only then).
 */
export function TrialBar() {
  const { isAr } = useUiStrings();
  const account = useCurrentAccount();
  // Read once per mount: the bar counts whole days, so a page left open
  // overnight shows yesterday's count until the next page.
  const [now] = useState(() => Date.now());
  const ends = account?.trialEndsAt;
  if (!ends || ends <= now) return null;
  const days = trialDaysLeft(ends, now);
  const date = formatDate(new Date(ends), "short", isAr ? "ar" : "en-GB");
  const message = isAr
    ? `تجربة مجانية: الأيام المتبقية ${days}، حتى ${date}. بدأت تلقائيًا عند تسجيلك، بأدوات خطتك وحدود الذكاء الاصطناعي للتجربة.`
    : `Free trial: ${days === 1 ? "1 day" : `${days} days`} left, until ${date}. It started when you signed up, with your plan's tools and the trial's AI limits.`;
  return (
    <aside data-trial-bar className="flex shrink-0 flex-wrap items-center gap-ctl-row bg-info-soft px-space-6 py-space-2 text-caption text-info">
      <span className="min-w-0 flex-1">{message}</span>
      <Button variant="secondary" size="sm" href="/account?tab=billing">
        {isAr ? "اختر خطة" : "Choose a plan"}
      </Button>
    </aside>
  );
}
