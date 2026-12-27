"use client";

import { Icon, Popover } from "@/components/ui";

/**
 * A (?) beside a heading on the AI Connector screen (ticket 15 Dec 2026):
 * what the option does and when to use it, with a link to the setup steps.
 * Opens on hover, keyboard (Enter) and tap; Escape closes it. Wide enough
 * for its text without scrolling, kept off the screen's edge (QA 16 Dec 2026).
 */
export function HelpTip({ label, text, stepsLabel }: { label: string; text: string; stepsLabel: string }) {
  return (
    <Popover
      openOnHover
      label={label}
      look={{ variant: "ghost", size: "xs", iconOnly: true }}
      button={<Icon name="question-circle" size={16} />}
      align="start"
      width={420}
      triggerData={{ "data-help-tip": true }}
    >
      {(close) => (
        <div className="flex flex-col gap-space-3 p-space-5" data-help-tip-panel>
          <p className="text-body text-text">{text}</p>
          <a
            href="#connector-steps"
            className="self-start text-body font-semibold"
            onClick={() => {
              close();
              document.getElementById("connector-steps")?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          >
            {stepsLabel}
          </a>
        </div>
      )}
    </Popover>
  );
}
