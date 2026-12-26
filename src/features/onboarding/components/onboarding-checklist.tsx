"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Button, Icon, Progress } from "@/components/ui";
import { useApp } from "@/contexts/AppContext";
import { useInterfaceLang } from "@/contexts/useInterfaceLang";
import { CHECKLIST, ONBOARDING_COPY as c, pick } from "../copy";
import { useOnboarding } from "../hooks/use-onboarding";
import type { ChecklistItemId } from "../types";

const OPEN_KEY = "mk.onboarding.checklistOpen";
const DONE_KEY = "mk.onboarding.doneSeen";

function stored(key: string): string | null {
  try {
    return typeof window === "undefined" ? null : localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Where each item is done, on the person's first brand. */
function hrefFor(id: ChecklistItemId, slug: string | null): string {
  if (id === "demo") return "/brands/demo";
  if (!slug) return "/brands/new";
  const base = `/w/${slug}`;
  switch (id) {
    case "send_form":
    case "studio_theme":
    case "read_answers":
      return `${base}/discovery`;
    case "brand_kit":
    case "files":
      return `${base}/assets`;
    case "voice":
      return `${base}/voice-setup`;
    case "tone_check":
      return `${base}/compliance?tab=tone&first=1`;
    case "publish":
      return `${base}/builder`;
    default:
      return `${base}/team`;
  }
}

/**
 * The first-steps card (spec 6.1), pinned above Nabeeh's launcher on the end
 * side. Items tick only from real events, re-read on each page change. Open
 * on the first visit, one line after that; "Hide" puts it away for good.
 * When everything is done it says so once, then stays gone.
 */
export function OnboardingChecklist() {
  const { onboarding, save, refresh } = useOnboarding();
  const { state } = useApp();
  const { lang } = useInterfaceLang();
  const path = usePathname();
  const active = !!onboarding?.active && onboarding.step === "done";
  // The card only draws after the onboarding state has loaded in the browser,
  // so reading storage here can't differ from a server render.
  const [open, setOpen] = useState(() => stored(OPEN_KEY) !== "0");
  const [doneSeen] = useState(() => stored(DONE_KEY) === "1");

  useEffect(() => {
    if (active) refresh();
  }, [active, path, refresh]);

  const completed = onboarding?.active && !!onboarding.completedAt;
  useEffect(() => {
    // The closing line shows on this load; the next one hides the card.
    if (completed) {
      try {
        localStorage.setItem(DONE_KEY, "1");
      } catch {}
    }
  }, [completed]);

  if (!active || !onboarding?.active || onboarding.checklistHidden || doneSeen) return null;
  const items = onboarding.checklist;
  if (!items.length) return null;
  const done = items.filter((i) => i.done).length;
  const slug = state.workspaces.find((w) => !w.isDemo && w.ownerAccountId === state.session?.accountId)?.slug ?? null;

  function toggle(next: boolean) {
    setOpen(next);
    try {
      localStorage.setItem(OPEN_KEY, next ? "1" : "0");
    } catch {}
  }

  const title = pick(c.checklistTitle, lang);
  const count = pick(c.checklistCount(done, items.length), lang);

  return (
    <aside
      aria-label={title}
      className="fixed bottom-24 end-space-8 z-sticky w-80 max-w-[calc(100vw-2rem)] rounded-card border border-hairline bg-surface-0 shadow-edge-pop max-sm:bottom-20 max-sm:end-space-6"
    >
      <div className="p-space-3">
        <Button
          variant="ghost"
          size="md"
          block
          aria-expanded={open}
          aria-label={`${title} · ${count}. ${pick(open ? c.checklistClose : c.checklistOpen, lang)}`}
          onClick={() => toggle(!open)}
          iconEnd={<Icon name={open ? "angle-down" : "angle-up"} size={16} />}
          className="justify-between"
        >
          {title} · {count}
        </Button>
      </div>
      <div className="px-space-5">
        <Progress value={(done / items.length) * 100} label={count} />
      </div>
      {open && (
        <div className="flex flex-col gap-space-3 p-space-5">
          {completed ? (
            <p className="text-body font-medium text-text">{pick(c.checklistDone, lang)}</p>
          ) : (
            <ol className="flex flex-col gap-space-2">
              {items.map((item) => (
                <li key={item.id}>
                  <Link
                    href={hrefFor(item.id, slug)}
                    className={`flex items-center gap-space-3 rounded-control px-space-2 py-space-2 text-body ${item.done ? "text-text-muted line-through" : "font-medium text-text"}`}
                  >
                    <Icon name={item.done ? "check-circle" : "circle"} size={18} className={item.done ? "text-success" : "text-text-muted"} />
                    <span className="min-w-0 flex-1">{pick(CHECKLIST[item.id], lang)}</span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
          <div className="flex justify-end">
            <Button variant="ghost" size="sm" onClick={() => void save({ checklistHidden: true })}>
              {pick(c.checklistHide, lang)}
            </Button>
          </div>
        </div>
      )}
    </aside>
  );
}
