"use client";

import { useState } from "react";
import { Button, EmptyHint, Icon } from "@/components/ui";
import type { Workspace } from "@/types";
import { nabeehCopy } from "../copy";
import { Chat, History } from "./nabeeh-panel";
import { useNabeehPanel } from "./nabeeh-panel-provider";

/**
 * Nabeeh on a page of its own: past chats down the side and the open chat
 * wide in the middle. It shares the open chat with the side panel, so
 * moving between them keeps the conversation. On a phone the list folds
 * away behind a "Past chats" button.
 */
export function NabeehPageView({ workspace, isAr }: { workspace: Workspace; isAr: boolean }) {
  const c = nabeehCopy(isAr);
  const panel = useNabeehPanel();
  const [listOpen, setListOpen] = useState(false);
  // Remounts the list when a new chat appears, so it shows at the top.
  const [listKey, setListKey] = useState(0);

  if (!panel) return <EmptyHint>{c.notAvailable}</EmptyHint>;

  const pick = (id: string | null) => {
    panel.pick(id);
    setListOpen(false);
  };

  return (
    <div className="flex min-h-0 flex-1 gap-space-8 px-space-6 pb-space-6 sm:px-space-10" data-nabeeh-page>
      <aside
        aria-label={c.history}
        className={`${listOpen ? "flex" : "hidden"} w-full shrink-0 flex-col gap-space-5 overflow-y-auto md:flex md:w-72`}
      >
        <div>
          <Button variant="secondary" size="sm" icon={<Icon name="plus" size={16} />} onClick={() => pick(null)}>
            {c.newChat}
          </Button>
        </div>
        <History key={listKey} workspace={workspace} isAr={isAr} onPick={pick} activeId={panel.chatId} />
      </aside>
      <section className={`${listOpen ? "hidden" : "flex"} min-h-0 min-w-0 flex-1 flex-col gap-space-5 md:flex`}>
        <div className="md:hidden">
          <Button variant="ghost" size="sm" icon={<Icon name="history" size={16} />} onClick={() => setListOpen(true)}>
            {c.history}
          </Button>
        </div>
        <div className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col">
          <Chat
            key={panel.chatKey}
            workspace={workspace}
            isAr={isAr}
            chatId={panel.chatId}
            onChat={(id) => {
              panel.noteChat(id);
              setListKey((k) => k + 1);
            }}
            onPick={pick}
          />
        </div>
      </section>
    </div>
  );
}
