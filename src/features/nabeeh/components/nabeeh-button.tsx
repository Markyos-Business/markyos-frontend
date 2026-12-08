"use client";

import { Avatar, Button } from "@/components/ui";
import { nabeehCopy } from "../copy";
import { useNabeehPanel } from "./nabeeh-panel-provider";

/** Opens the Nabeeh panel, beside Help and the bell in the brand top bar. */
export function NabeehButton({ isAr }: { isAr: boolean }) {
  const panel = useNabeehPanel();
  if (!panel) return null;
  const c = nabeehCopy(isAr);
  return (
    <Button
      variant="ghost"
      size="md"
      icon={<Avatar variant="nabeeh" size={22} />}
      aria-expanded={panel.open}
      aria-haspopup="dialog"
      onClick={(e) => panel.openNabeeh(e.currentTarget)}
      data-nabeeh-open
    >
      <span className="hidden sm:inline">{c.open}</span>
      <span className="sr-only sm:hidden">{c.open}</span>
    </Button>
  );
}
