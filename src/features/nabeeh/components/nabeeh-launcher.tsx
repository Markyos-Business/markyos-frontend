"use client";

import { useSyncExternalStore } from "react";
import { Avatar, Kbd } from "@/components/ui";
import type { NabeehCopy } from "../copy";

const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
const never = () => () => {};

/**
 * Nabeeh's way in on every brand page: a bar floating in the bottom corner
 * (end side), Notion-style, with Nabeeh's face, "Ask Nabeeh" and the
 * shortcut. On a phone it is the face alone, a square button.
 * Hidden while the panel is open.
 */
export function NabeehLauncher({ c, onOpen }: { c: NabeehCopy; onOpen: (from: HTMLElement) => void }) {
  // The server can't know the platform: Ctrl+J until the browser says ⌘J.
  const mac = useSyncExternalStore(never, isMac, () => false);
  const keys = mac ? "⌘J" : "Ctrl+J";
  return (
    <button /* button-audit-ignore: the floating Nabeeh launcher, drawn as a raised bar like Notion's */
      type="button"
      aria-label={c.open}
      aria-haspopup="dialog"
      aria-keyshortcuts={mac ? "Meta+J" : "Control+J"}
      title={`${c.open} (${keys})`}
      onClick={(e) => onOpen(e.currentTarget)}
      className="mk-btn fixed bottom-space-8 end-space-8 z-sticky flex h-ctl-lg animate-fade-up items-center gap-space-4 rounded-card bg-surface-1 shadow-edge-pop ps-space-4 pe-space-4 max-sm:bottom-space-6 max-sm:end-space-6 max-sm:w-ctl-lg max-sm:justify-center max-sm:rounded-lg max-sm:px-0 sm:w-72"
      data-nabeeh-open
    >
      <Avatar variant="nabeeh" size={28} />
      <span className="flex-1 text-start text-body text-text-muted max-sm:hidden">{c.open}</span>
      <span className="max-sm:hidden" aria-hidden>
        <Kbd>{keys}</Kbd>
      </span>
    </button>
  );
}
