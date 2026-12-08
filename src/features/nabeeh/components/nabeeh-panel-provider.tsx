"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { Drawer, IconButton } from "@/components/ui";
import { useSession } from "@/contexts/AppContext";
import { API_ENABLED } from "@/lib/api/client";
import { canEdit, roleOn } from "@/lib/data/access";
import type { Workspace } from "@/types";
import { nabeehCopy } from "../copy";
import { NabeehPanel } from "./nabeeh-panel";

type NabeehPanelApi = { open: boolean; openNabeeh: (from?: HTMLElement | null) => void };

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
 * brand page, opened from the top bar. Mounted once in the brand layout, so
 * the open chat stays as the person moves between pages. Owners and editors
 * only, where the server is; for anyone else there's no provider and the
 * button hides.
 */
export function NabeehPanelProvider({ workspace, isAr, children }: { workspace: Workspace; isAr: boolean; children: ReactNode }) {
  const c = nabeehCopy(isAr);
  const role = roleOn(workspace, useSession());
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<"chat" | "history">("chat");
  const [chatId, setChatIdState] = useState<string | null>(() => readChat(workspace.id));
  const setChatId = useCallback(
    (id: string | null) => {
      setChatIdState(id);
      keepChat(workspace.id, id);
    },
    [workspace.id]
  );
  // A new key starts a fresh chat; it changes when one is picked or started.
  const [chatKey, setChatKey] = useState(0);
  const returnTo = useRef<HTMLElement | null>(null);

  const openNabeeh = useCallback((from?: HTMLElement | null) => {
    returnTo.current = from ?? null;
    setOpen(true);
  }, []);
  const close = useCallback(() => {
    setOpen(false);
    returnTo.current?.focus();
  }, []);
  const api = useMemo(() => ({ open, openNabeeh }), [open, openNabeeh]);

  if (!API_ENABLED || !canEdit(role)) return <>{children}</>;

  const pick = (id: string | null) => {
    setChatId(id);
    setChatKey((k) => k + 1);
    setView("chat");
  };

  return (
    <NabeehPanelContext.Provider value={api}>
      {children}
      <Drawer
        open={open}
        title={view === "history" ? c.history : c.title}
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
          </>
        }
      >
        {open && (
          <NabeehPanel
            key={view === "history" ? "history" : chatKey}
            workspace={workspace}
            isAr={isAr}
            view={view}
            chatId={chatId}
            onChat={setChatId}
            onPick={pick}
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
