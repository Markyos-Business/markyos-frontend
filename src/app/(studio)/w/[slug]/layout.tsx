"use client";

import { useEffect, useRef } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useApp } from "@/contexts/AppContext";
import { canEdit, roleOn } from "@/lib/data/access";
import { AppLayout, Sidebar } from "@/features/shell";
import { UiStringsProvider } from "@/components/ui";
import { canOpenBrandPage } from "@/lib/data/brandNavigation";
import { BrandAccessNotice, BrandLoading, ClientBrandHome } from "@/features/shell";
import { PaymentFailedBanner } from "@/features/billing";
import { DemoBanner, TASK_PAGE } from "@/features/onboarding";
import { NabeehPanelProvider } from "@/features/nabeeh";

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams<{ slug: string }>();
  const { state, hydrated, getWorkspace, uiLang, slugMoves } = useApp();
  const router = useRouter();
  const pathname = usePathname();
  const found = getWorkspace(params.slug);

  /**
   * The guidelines editor runs without the studio's own navigation.
   *
   * Every other page here is a form or a list, and the sidebar costs it nothing.
   * The editor is a canvas, and the sidebar was the fourth column of chrome
   * around it — studio nav, tools, top bar, inspector — leaving the page being
   * designed about half the window on a 1600px screen. A design tool earns its
   * keep by how much of the screen is the thing you are designing, so this one
   * takes the whole window and carries its own way back out. Onboarding's
   * first tasks do the same, for one thing at a time (Stitch a5b–a5f).
   */
  const focused = !!pathname && (/\/builder(\/|$)/.test(pathname) || TASK_PAGE.test(pathname));
  /*
   * The one place brand access is enforced in the app.
   *
   * `getWorkspace` is deliberately unfiltered, because the client link at
   * /v/<slug> and a share link at /s/<token> both resolve through it with
   * nobody signed in. This is the studio-admin shell, where the opposite is
   * true: only the brand's owner and the people on its team may open it. The
   * server enforces the same rule on every request; this decides what shows.
   *
   * Treated as "not found" rather than "not allowed", and bounced to the
   * gallery the same way a made-up slug is. Saying "that brand exists but
   * isn't yours" would confirm the slug to someone guessing at them.
   */
  const role = found ? roleOn(found, state.session) : null;
  const ws = role ? found : undefined;
  const readOnly = !!ws && !canEdit(role);

  /*
   * View only, at the source of input.
   *
   * The store already refuses a viewer's edits, but many fields keep a draft
   * of their own and would go on showing what was typed, some with a "saved"
   * toast after it. Stopping typing, pasting and dropping here, before any
   * page sees them, keeps every field showing the stored value. Clicks still
   * go through: tabs, links and anything else that only shows things.
   * Inputs that edit nothing of the brand (asking it a question, checking
   * your own writing) sit inside `data-viewer-input` and still take typing.
   */
  const pane = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = pane.current;
    if (!el || !readOnly) return;
    const stop = (e: Event) => {
      if (e.target instanceof Element && e.target.closest("[data-viewer-input]")) return;
      e.preventDefault();
    };
    const events = ["beforeinput", "paste", "drop"] as const;
    events.forEach((type) => el.addEventListener(type, stop, true));
    return () => events.forEach((type) => el.removeEventListener(type, stop, true));
  }, [readOnly, ws]);

  useEffect(() => {
    if (!hydrated) return;
    if (!state.session) {
      // Come back here after signing in, rather than dumping them on the
      // gallery having forgotten what they clicked.
      router.replace(`/login?next=${encodeURIComponent(`/w/${params.slug}/overview`)}`);
      return;
    }
    if (ws) return;
    // The server moved this brand to a free address after it was created
    // here; follow it, keeping whichever page of the brand was open and what
    // it was opened with (`?source=interview` on a first task).
    const moved = slugMoves[params.slug];
    if (moved) router.replace(pathname.replace(`/w/${params.slug}`, `/w/${moved}`) + window.location.search);
    else router.replace("/brands");
  }, [hydrated, state.session, ws, router, params.slug, slugMoves, pathname]);

  const isAr = uiLang(ws) === "ar";

  /*
   * The document's own direction follows the brand being worked on.
   *
   * The shell below already sets `dir` on its wrapper, which mirrors everything
   * *inside* it. What it cannot reach is anything rendered at the document root
   * — the toast stack and the dialog layer — so a confirmation in an Arabic
   * workspace appeared on the side the eye had just left, and the logical
   * properties those components use resolved against an LTR document and
   * quietly did nothing.
   *
   * Reset on the way out, because the gallery, the login page and a client's
   * guideline are not this brand and do not inherit its language.
   */
  useEffect(() => {
    if (!ws) return;
    const root = document.documentElement;
    const before = root.getAttribute("dir");
    const beforeLang = root.getAttribute("lang");
    root.setAttribute("dir", isAr ? "rtl" : "ltr");
    root.setAttribute("lang", isAr ? "ar" : "en");
    return () => {
      if (before) root.setAttribute("dir", before);
      else root.removeAttribute("dir");
      if (beforeLang) root.setAttribute("lang", beforeLang);
    };
  }, [ws, isAr]);

  // Still loading: the shapes of the page, never a blank screen.
  if (!hydrated) return <BrandLoading />;
  if (!state.session || !ws) return null;
  // A client never receives the studio's document, so the studio pages would
  // all be empty for them: they get one page that leads to the guideline.
  if (role === "client") {
    return (
      <UiStringsProvider lang={isAr ? "ar" : "en"}>
        <ClientBrandHome workspace={ws} isAr={isAr} />
      </UiStringsProvider>
    );
  }

  return (
    // The kit's own words follow this brand's language, like the rest of its pages.
    <UiStringsProvider lang={isAr ? "ar" : "en"}>
    {/* Nabeeh's panel stays open, on the same chat, from page to page. */}
    <NabeehPanelProvider key={ws.id} workspace={ws} isAr={isAr}>
    <AppLayout
      dir={isAr ? "rtl" : "ltr"}
      style={{ fontFamily: isAr ? "var(--font-arabic)" : "var(--font-sans)" }}
      sidebar={!focused && <Sidebar workspace={ws} />}
      paneRef={pane}
      notices={!ws.isDemo && (!pathname || !TASK_PAGE.test(pathname))}
    >
      {/* The demo brand says so on top of every page, in place of the other bars. */}
      {ws.isDemo && <DemoBanner ws={ws} />}
      {/* Typing does nothing for viewers and clients (above), and this is
          what tells them why. */}
      {readOnly && (
        <div
          role="status"
          className="px-7 py-2 text-[12.5px]"
          style={{ background: "var(--surface-1)", boxShadow: "inset 0 -1px 0 var(--hairline)", color: "var(--text-muted)" }}
        >
          {isAr
            ? "يمكنك عرض هذه العلامة فقط، دون تعديلها."
            : `You're a ${role} on this brand, so it's view only. Ask the owner if you need to make changes.`}
        </div>
      )}
      {/* A failed renewal in its grace, for the owner (billing epic 3.2). */}
      {!focused && <PaymentFailedBanner ws={ws} isAr={isAr} />}
      {canOpenBrandPage(role, pathname, ws.slug, ws.ownerAccountType, ws.companyFree) ? children : <BrandAccessNotice workspace={ws} isAr={isAr} />}
    </AppLayout>
    </NabeehPanelProvider>
    </UiStringsProvider>
  );
}
