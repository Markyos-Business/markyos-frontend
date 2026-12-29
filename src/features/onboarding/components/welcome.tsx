"use client";

import Link from "next/link";
import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Badge, Button, Icon } from "@/components/ui";
import { useApp } from "@/contexts/AppContext";
import { useStudioPage } from "@/contexts/pageGuards";
import { useInterfaceLang } from "@/contexts/useInterfaceLang";
import { canEdit, roleOn } from "@/lib/data/access";
import { publishedGuidelineHref } from "@/lib/data/brandNavigation";
import type { Workspace } from "@/types";
import { pick } from "../copy";
import { useOnboarding } from "../hooks/use-onboarding";
import { WELCOME_COPY as c } from "../task-copy";
import { TaskBar } from "./task-bar";
import { TaskCard } from "./task-shell";

/**
 * /welcome (Stitch a5d, I02 and I03): the one page someone who joined on an
 * invitation sees before the app. A company's employee gets the three things
 * they came for; a studio's collaborator gets their projects. Opening
 * anything here marks it seen.
 */
export function Welcome() {
  const { ready } = useStudioPage();
  const { state, hydrated } = useApp();
  const { onboarding, seenWelcome } = useOnboarding();
  const { lang } = useInterfaceLang();
  const router = useRouter();
  const mine = useMemo(() => state.workspaces.filter((w) => !w.isDemo && roleOn(w, state.session)), [state.workspaces, state.session]);
  const due = onboarding && !onboarding.active && !!onboarding.welcome;
  const gone = hydrated && onboarding && (!due || !mine.length);

  useEffect(() => {
    if (gone) router.replace("/brands");
  }, [gone, router]);

  if (!ready || !due || !mine.length) return null;
  const only = mine.length === 1 ? mine[0] : null;
  const leave = (href: string) => {
    void seenWelcome().then(() => router.push(href));
  };
  return (
    <div className="flex min-h-screen flex-col">
      <TaskBar screen="welcome" />
      <main className="mk-large-cards flex flex-1 flex-col items-center justify-center px-space-6 py-space-10">
        <div className="w-full max-w-xl">{only?.ownerAccountType === "company" ? <Employee ws={only} lang={lang} onLeave={leave} /> : <Collaborator brands={mine} lang={lang} onLeave={leave} />}</div>
      </main>
    </div>
  );
}

type Leave = (href: string) => void;

function Employee({ ws, lang, onLeave }: { ws: Workspace; lang: "en" | "ar"; onLeave: Leave }) {
  const { state } = useApp();
  const p = (text: { en: string; ar: string }) => pick(text, lang);
  const base = `/w/${ws.slug}`;
  const editor = canEdit(roleOn(ws, state.session));
  // The live guide when there is one; an editor can open the draft instead.
  const guide = publishedGuidelineHref(ws) ?? (editor ? `${base}/builder` : `${base}/visual-identity`);
  const actions = [
    { href: guide, icon: "book", title: c.openGuide, line: c.openGuideLine, main: true },
    { href: `${base}/visual-identity?tab=logo`, icon: "download", title: c.getLogo, line: c.getLogoLine },
    { href: `${base}/compliance?tab=tone`, icon: "spellcheck", title: c.checkText, line: c.checkTextLine },
  ];
  return (
    <TaskCard className="flex flex-col gap-space-8" data-welcome="company">
      <div className="flex flex-col items-start gap-space-4">
        <span className="self-end"><Badge>{p(c.companyRole)}</Badge></span>
        <div className="flex flex-col gap-space-2">
          <h1 className="text-h2 font-bold break-words text-text">{p(c.companyTitle(ws.name))}</h1>
          <p className="text-body text-text-muted">{p(c.companySub)}</p>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-space-5 sm:grid-cols-3">
        {actions.map((a) => (
          <Link
            key={a.icon}
            href={a.href}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey) return;
              e.preventDefault();
              onLeave(a.href);
            }}
            className={`flex flex-col gap-space-6 rounded-card border p-space-6 ${a.main ? "border-accent bg-accent text-accent-ink" : "border-hairline bg-canvas text-text"}`}
          >
            <Icon name={a.icon} size={22} />
            <span className="flex flex-col">
              <span className="text-body font-semibold">{p(a.title)}</span>
              <span className={`text-caption ${a.main ? "" : "text-text-muted"}`}>{p(a.line)}</span>
            </span>
          </Link>
        ))}
      </div>
      <p className="text-caption text-text-muted">{p(c.companyNote)}</p>
      <Button variant="ghost" onClick={() => onLeave(`${base}/overview`)}>
        {p(c.goOn)}
      </Button>
    </TaskCard>
  );
}

function Collaborator({ brands, lang, onLeave }: { brands: Workspace[]; lang: "en" | "ar"; onLeave: Leave }) {
  const { state } = useApp();
  const p = (text: { en: string; ar: string }) => pick(text, lang);
  // Whose projects these are, when they all belong to one person.
  const owners = new Set(brands.map((ws) => ws.team?.find((m) => m.role === "owner")?.name?.trim() ?? ""));
  const owner = owners.size === 1 ? [...owners][0] : "";
  return (
    <TaskCard className="flex flex-col gap-space-8" data-welcome="studio">
      <div className="flex flex-col gap-space-2">
        <h1 className="text-h2 font-bold text-text">{p(owner ? c.studioTitleWith(owner) : c.studioTitle)}</h1>
        <p className="text-body text-text-muted">{p(c.studioSub)}</p>
      </div>
      <ul className="flex flex-col gap-space-5">
        {brands.slice(0, 6).map((ws, i) => {
          const role = roleOn(ws, state.session);
          return (
            <li key={ws.id} className="flex items-center justify-between gap-space-5 rounded-card border border-hairline bg-canvas p-space-6">
              <span className="flex min-w-0 flex-col">
                <bdi dir="auto" className="truncate text-body font-semibold text-text">{ws.name}</bdi>
                {role && <span className="text-caption text-text-muted">{p(c.roles[role])}</span>}
              </span>
              <Button variant={i === 0 ? "primary" : "secondary"} aria-label={`${p(c.openProject)}: ${ws.name}`} onClick={() => onLeave(`/w/${ws.slug}/overview`)}>
                {p(c.openProject)}
              </Button>
            </li>
          );
        })}
      </ul>
      <Button variant="ghost" onClick={() => onLeave("/brands")}>
        {p(c.goOn)}
      </Button>
    </TaskCard>
  );
}
