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
      // A white pill with a hairline in the bottom corner (Stitch shell c0).
      className="mk-btn fixed bottom-space-8 end-space-8 z-sticky flex h-ctl-md animate-fade-up items-center gap-space-3 rounded-full border border-hairline bg-surface-0 shadow-edge-pop ps-space-3 pe-space-3 max-sm:bottom-space-6 max-sm:end-space-6 max-sm:w-ctl-md max-sm:justify-center max-sm:px-0"
      data-nabeeh-open
    >
      <Avatar variant="nabeeh" size={24} />
      <span className="text-start text-body font-semibold text-text max-sm:hidden">{c.open}</span>
      <span className="max-sm:hidden" aria-hidden>
        <Kbd>{keys}</Kbd>
      </span>
    </button>
  );
}
