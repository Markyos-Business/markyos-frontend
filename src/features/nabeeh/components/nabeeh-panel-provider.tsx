"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Avatar, Drawer, IconButton } from "@/components/ui";
import { useSession } from "@/contexts/AppContext";
import { API_ENABLED } from "@/lib/api/client";
import { canEdit, roleOn } from "@/lib/data/access";
import type { Workspace } from "@/types";
import { nabeehCopy } from "../copy";
import { NabeehLauncher } from "./nabeeh-launcher";
import { NabeehPanel } from "./nabeeh-panel";

type NabeehPanelApi = {
  open: boolean;
  openNabeeh: (from?: HTMLElement | null) => void;
  /** The open chat, shared by the panel and the full page. */
  chatId: string | null;
  /** Changes whenever a chat is picked or started, to remount the chat view. */
  chatKey: number;
  /** Open a past chat, or start a new one with null. */
  pick: (id: string | null) => void;
  /** A new chat got its id from the server. */
  noteChat: (id: string) => void;
  /** The full page (/w/<slug>/nabeeh) is open: the drawer and button step aside. */
  onPage: boolean;
};

const NabeehPanelContext = createContext<NabeehPanelApi | null>(null);

// The open chat, per brand, for this browser tab: a reload opens it again.
const stored = (brandId: string) => `nabeeh-chat:${brandId}`;
function readChat(brandId: string): string | null {
  try {
    return typeof window === "undefined" ? null : window.sessionStorage.getItem(stored(brandId));
  } catch {
    return null;
  }
}
function keepChat(brandId: string, id: string | null) {
  try {
    if (id) window.sessionStorage.setItem(stored(brandId), id);
    else window.sessionStorage.removeItem(stored(brandId));
  } catch {
    // Private windows may refuse storage; the chat still works, just not across reloads.
  }
}

/**
 * The Nabeeh panel: a chat about the whole brand on the end side of every
 * brand page, opened from the floating launcher or Ctrl+J. Mounted once in the brand layout, so
 * the open chat stays as the person moves between pages. Owners and editors
 * only, where the server is; for anyone else there's no provider and the
 * button hides.
 */
export function NabeehPanelProvider({ workspace, isAr, children }: { workspace: Workspace; isAr: boolean; children: ReactNode }) {
  const c = nabeehCopy(isAr);
  const role = roleOn(workspace, useSession());
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<"chat" | "history">("chat");
  // A reply is on its way: the header says "Thinking" and the face thinks.
  const [busy, setBusy] = useState(false);
  const [chatId, setChatIdState] = useState<string | null>(() => readChat(workspace.id));
  const setChatId = (id: string | null) => {
    setChatIdState(id);
    keepChat(workspace.id, id);
  };
  // A new key starts a fresh chat; it changes when one is picked or started.
  const [chatKey, setChatKey] = useState(0);
  const returnTo = useRef<HTMLElement | null>(null);

  // The React Compiler memoizes these; no manual useCallback/useMemo.
  const openNabeeh = (from?: HTMLElement | null) => {
    returnTo.current = from ?? null;
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    returnTo.current?.focus();
  };
  const pick = (id: string | null) => {
    setChatId(id);
    setChatKey((k) => k + 1);
    setView("chat");
  };
  // The interview is a talk with Nabeeh too: no second way in beside it.
  const onPage = /^\/w\/[^/]+\/(nabeeh|strategy-setup)(\/|$)/.test(pathname ?? "");
  const available = API_ENABLED && canEdit(role) && !workspace.companyFree;

  // Ctrl+J (⌘J on a Mac) opens and closes the panel from anywhere, as in
  // Notion. By key position (KeyJ), so it works on an Arabic layout too.
  useEffect(() => {
    if (!available || onPage) return;
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey || e.code !== "KeyJ") return;
      e.preventDefault();
      setOpen((now) => {
        if (now) returnTo.current?.focus();
        else returnTo.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        return !now;
      });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [available, onPage]);
  const api = { open, openNabeeh, chatId, chatKey, pick, noteChat: setChatId, onPage };

  // No Nabeeh on Company Free (a plan or the trial brings it): no button either.
  if (!available) return <>{children}</>;

  return (
    <NabeehPanelContext.Provider value={api}>
      {children}
      {!open && !onPage && <NabeehLauncher c={c} onOpen={openNabeeh} />}
      <Drawer
        open={open && !onPage}
        title={view === "history" ? c.history : c.title}
        heading={
          view === "history" ? undefined : (
            <span className="flex items-center gap-space-4">
              <Avatar variant="nabeeh" size={28} state={busy ? "thinking" : "resting"} />
              {c.title}
              <span className="flex items-center gap-space-2 text-caption font-normal text-text-muted" data-nabeeh-status>
                <span aria-hidden className={`size-1.5 rounded-full ${busy ? "animate-typing bg-warning motion-reduce:animate-none" : "bg-success"}`} />
                {busy ? c.thinking : c.online}
              </span>
            </span>
          )
        }
        onClose={close}
        closeLabel={c.close}
        actions={
          <>
            {view === "history" ? (
              <IconButton icon="arrow-left" label={c.back} onClick={() => setView("chat")} />
            ) : (
              <IconButton icon="history" label={c.history} onClick={() => setView("history")} />
            )}
            <IconButton icon="plus" label={c.newChat} onClick={() => pick(null)} />
            {/* The same chat, on a page of its own (Notion-style full screen). */}
            <IconButton icon="expand-arrows-alt" label={c.openPage} href={`/w/${workspace.slug}/nabeeh`} onClick={() => setOpen(false)} />
          </>
        }
      >
        {open && !onPage && (
          <NabeehPanel
            key={view === "history" ? "history" : chatKey}
            workspace={workspace}
            isAr={isAr}
            view={view}
            chatId={chatId}
            onChat={setChatId}
            onPick={pick}
            onBusy={setBusy}
          />
        )}
      </Drawer>
    </NabeehPanelContext.Provider>
  );
}

/** The panel's state and `openNabeeh`, or null where there's no panel. */
export function useNabeehPanel(): NabeehPanelApi | null {
  return useContext(NabeehPanelContext);
}
