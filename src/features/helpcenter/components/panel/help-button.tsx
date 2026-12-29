"use client";

import { Button, Icon, IconButton } from "@/components/ui";
import { HELP_SCREENS, type HelpScreen } from "../../help-map";
import { useHelpCopy } from "../../hooks/use-help-copy";
import { useHelpPanel } from "./help-panel-provider";

/**
 * A screen's Help button: opens the panel on the screen's own article
 * (help-map.ts), else on the help home. The app's header shows the ? alone;
 * `labelled` spells it out for people who are new (the first-run screens);
 * "wide" does so from tablet width up, where a phone needs the room.
 */
export function HelpButton({ screen, labelled }: { screen?: HelpScreen; labelled?: boolean | "wide" }) {
  const { h } = useHelpCopy();
  const panel = useHelpPanel();
  if (!panel) return null;
  const open = () => panel.openHelp(screen ? HELP_SCREENS[screen] : undefined);
  if (!labelled) return <IconButton icon="question-circle" label={h.panel.openFor} onClick={open} />;
  return (
    <Button variant="ghost" size="sm" icon={<Icon name="question-circle" size={16} />} onClick={open}>
      <span className={labelled === "wide" ? "max-sm:sr-only" : undefined}>{h.panel.open}</span>
    </Button>
  );
}
