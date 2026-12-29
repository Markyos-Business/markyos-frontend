"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Badge, Button, Icon, IconButton, useToast } from "@/components/ui";
import { HELP_SCREENS, useHelpPanel } from "@/features/helpcenter";
import { useApp } from "@/contexts/AppContext";
import { useInterfaceLang } from "@/contexts/useInterfaceLang";
import { CHECKLIST, GOALS, ONBOARDING_COPY as c, pick } from "../copy";
import { useOnboarding } from "../hooks/use-onboarding";
import { TASK_PAGE, stepBrand, stepHref } from "../utils/steps";

const OPEN_KEY = "mk.onboarding.checklistOpen";
const DONE_KEY = "mk.onboarding.doneSeen";

function stored(key: string): string | null {
  try {
    return typeof window === "undefined" ? null : localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** On a phone the open card would cover the page, so it starts as its one line there. */
const startsOpen = () => typeof window !== "undefined" && window.matchMedia("(min-width: 640px)").matches;

/**
 * The first-steps card (spec 6.1), pinned above Nabeeh's launcher on the end
 * side. Items tick only from real events, re-read on each page change. Open
 * until collapsed; "Hide" puts it away until the account menu brings it back.
 * When everything is done it says so once, then stays gone.
 */
export function OnboardingChecklist() {
  const { onboarding, save, refresh } = useOnboarding();
  const { state } = useApp();
  const { lang } = useInterfaceLang();
  const path = usePathname();
  const router = useRouter();
  const { showToast } = useToast();
  const help = useHelpPanel();
  const [busy, setBusy] = useState(false);
  const active = !!onboarding?.active && onboarding.step === "done";
  // The card only draws after the onboarding state has loaded in the browser,
  // so reading storage here can't differ from a server render.
  const [open, setOpen] = useState(() => (stored(OPEN_KEY) ?? (startsOpen() ? "1" : "0")) === "1");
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
  if (TASK_PAGE.test(path)) return null;
  const items = onboarding.checklist;
  if (!items.length) return null;
  const done = items.filter((i) => i.done).length;
  const next = items.find((i) => !i.done);
  const slug = stepBrand(state.workspaces.filter((w) => !w.isDemo && w.ownerAccountId === state.session?.accountId), path)?.slug ?? null;
  const goal = Object.values(GOALS[onboarding.side]).find((g) => g.value === onboarding.goal);

  function toggle(to: boolean) {
    setOpen(to);
    try {
      localStorage.setItem(OPEN_KEY, to ? "1" : "0");
    } catch {}
  }

  async function changeGoal() {
    setBusy(true);
    try {
      await save({ step: "about" });
      router.push("/start/about");
    } catch {
      showToast(pick(c.prepareFailed, lang), "danger");
    } finally {
      setBusy(false);
    }
  }

  const title = pick(c.checklistTitle, lang);
  const count = pick(c.checklistCount(done, items.length), lang);

  return (
    <aside
      aria-label={title}
      className="fixed bottom-24 end-space-8 z-sticky w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-card border border-hairline bg-card shadow-edge-pop max-sm:bottom-20 max-sm:end-space-6"
    >
      <div className={`flex items-center justify-between gap-space-3 bg-canvas px-space-6 py-space-4 ${open ? "border-b border-hairline" : ""}`}>
        <div className="flex min-w-0 flex-col">
          <h2 className="truncate text-body font-semibold text-text">{title}</h2>
          <span className="text-caption text-text-muted">{count}</span>
        </div>
        <div className="flex shrink-0 items-center gap-space-1">
          <IconButton icon={open ? "angle-down" : "angle-up"} size="sm" label={pick(open ? c.checklistClose : c.checklistOpen, lang)} aria-expanded={open} onClick={() => toggle(!open)} />
          <Button variant="ghost" size="sm" onClick={() => void save({ checklistHidden: true }).catch(() => {})}>
            {pick(c.checklistHide, lang)}
          </Button>
        </div>
      </div>
      {open && (
        <div className="flex flex-col gap-space-5 p-space-6">
          {completed ? (
            <p className="text-body font-semibold text-text">{pick(c.checklistDone, lang)}</p>
          ) : (
            <>
              {goal && (
                <div className="flex items-center justify-between gap-space-4 text-caption">
                  <span className="text-text-muted">{pick(c.checklistPath, lang)}</span>
                  <Badge>{pick(goal, lang)}</Badge>
                </div>
              )}
              <ol className="flex flex-col gap-space-1">
                {items.map((item) => (
                  <li key={item.id}>
                    <Link /* button-audit-ignore: a line in the first-steps list */
                      href={stepHref(item.id, slug)}
                      aria-current={item === next ? "step" : undefined}
                      className={`mk-tap flex min-h-8 items-center gap-space-4 rounded-control text-body ${item.done ? "text-text-muted line-through" : item === next ? "font-semibold text-text" : "text-text-secondary"}`}
                    >
                      <Icon name={item.done ? "check-circle" : "circle"} size={16} className={item.done ? "text-success" : item === next ? "text-text" : "text-text-faint"} />
                      <span className="min-w-0 flex-1">{pick(CHECKLIST[item.id], lang)}</span>
                    </Link>
                  </li>
                ))}
              </ol>
              <div className="flex items-center gap-ctl-row">
                {next && (
                  <Button variant="primary" className="flex-1" href={stepHref(next.id, slug)}>
                    {pick(c.checklistNext, lang)}
                  </Button>
                )}
                <Button variant="secondary" loading={busy} onClick={() => void changeGoal()}>
                  {pick(c.checklistChange, lang)}
                </Button>
              </div>
              {/* The tour is written for company accounts. */}
              {help && onboarding.side === "company" && (
                <Button variant="ghost" size="sm" className="self-start" icon={<Icon name="question-circle" size={16} />} onClick={() => help.openHelp(HELP_SCREENS["start.company"])}>
                  {pick(c.checklistTour, lang)}
                </Button>
              )}
            </>
          )}
        </div>
      )}
    </aside>
  );
}
