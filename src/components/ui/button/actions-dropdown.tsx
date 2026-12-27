"use client";

import { buttonLook } from "./button";
import { useState, type KeyboardEvent } from "react";
import { usePhoneViewport } from "@/hooks/useNarrowViewport";
import { SOFT_VARIANT_CLASSES } from "../badge/variants";
import { ActionSheet } from "../overlay/action-sheet";
import { Popover } from "../overlay/popover";
import { Icon } from "../icon";
import { useUiStrings } from "../ui-strings";

type ActionTone = "accent" | "info" | "success" | "warning" | "danger";

type ActionItem = {
  label: string;
  /** An icon name from the icon set. */
  icon: string;
  onSelect: () => void;
  /** Colours the item's icon tile; `danger` for anything destructive. */
  tone?: ActionTone;
  /** Shown but not choosable; `reason` says why, as its tooltip. */
  disabled?: boolean;
  reason?: string;
};

type ActionsDropdownProps = {
  items: ActionItem[];
  /** The trigger's text and accessible name. */
  label?: string;
  align?: "start" | "end";
  /** Just the ⋯ glyph, square, with `label` as its accessible name: a table row's menu. Default false. */
  iconOnly?: boolean;
  /** The ⋯ square as a bordered button, beside a page's other buttons (Stitch c1). */
  outlined?: boolean;
  /** A labelled trigger's glyph, before its label: `plus` for an "Add …" menu. Default: ⋯ after it. */
  icon?: string;
  /** The trigger's control size, to match the buttons beside it. Default md. */
  size?: "sm" | "md";
  /** The phone action sheet's heading, e.g. "Nour Haddad actions". Defaults to `label`. */
  title?: string;
};

/**
 * What opens the menu: the ⋯ square for a row (a ghost icon button), or a
 * labelled secondary button. The look is drawn on the trigger <button> itself,
 * never on a box inside it, so hover, focus and the open menu each show one
 * shape (review, 22 Nov 2026).
 */
const triggerLook = (iconOnly: boolean, size: "sm" | "md", outlined: boolean) =>
  ({ variant: iconOnly && !outlined ? "ghost" : "secondary", size, iconOnly }) as const;

const TriggerContent = ({ label, iconOnly, icon }: { label: string; iconOnly: boolean; icon?: string }) =>
  iconOnly ? <Icon name="ellipsis-h" size={16} /> : icon ? <><Icon name={icon} size={16} />{label}</> : <>{label}<Icon name="ellipsis-h" size={16} /></>;

/**
 * A row's or a page's secondary actions behind one button.
 *
 * On a phone it opens an action sheet from the bottom (`ActionSheet`); wider,
 * a dropdown built on Popover, which closes on a choice, an outside click and
 * Escape, returns focus to the trigger, and hangs off the same edge of it on
 * either side of the page.
 */
/** Arrow keys, Home and End move between a menu's items, as a menu should; Tab still leaves it. */
function moveInMenu(e: KeyboardEvent<HTMLDivElement>) {
  const keys = ["ArrowDown", "ArrowUp", "Home", "End"];
  if (!keys.includes(e.key)) return;
  const items = [...e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)')];
  if (!items.length) return;
  e.preventDefault();
  const at = items.indexOf(document.activeElement as HTMLButtonElement);
  const next =
    e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : e.key === "ArrowDown" ? (at + 1) % items.length : (at - 1 + items.length) % items.length;
  items[next].focus();
}

const ActionsDropdown = ({ items, label: labelProp, align = "end", iconOnly = false, outlined = false, icon, size = "md", title }: ActionsDropdownProps) => {
  const { t } = useUiStrings();
  const label = labelProp ?? t.actions;
  const phone = usePhoneViewport();
  const [sheetOpen, setSheetOpen] = useState(false);
  const look = triggerLook(iconOnly, size, outlined);

  if (phone) {
    return (
      <>
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={sheetOpen}
          aria-label={label}
          title={label}
          onClick={() => setSheetOpen(true)}
          data-variant={look.variant}
          data-size={size}
          className={`${buttonLook(look.variant, size)} ${iconOnly ? `${size === "sm" ? "w-ctl-sm" : "w-ctl-md"} !px-0 text-text-muted` : ""}`}
        >
          <TriggerContent label={label} iconOnly={iconOnly} icon={icon} />
        </button>
        <ActionSheet open={sheetOpen} title={title ?? label} items={items} onClose={() => setSheetOpen(false)} />
      </>
    );
  }

  return (
    <Popover label={label} align={align} width={208} look={look} button={<TriggerContent label={label} iconOnly={iconOnly} icon={icon} />}>
      {(close) => (
        <div role="menu" aria-label={label} onKeyDown={moveInMenu} className="flex flex-col p-space-2">
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              aria-disabled={item.disabled}
              title={item.disabled ? item.reason : undefined}
              onClick={() => {
                close();
                item.onSelect();
              }}
              className="flex w-full items-center gap-space-4 rounded-lg px-space-3 py-space-2 text-start text-body disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span className={`flex size-9.5 shrink-0 items-center justify-center rounded-lg ${SOFT_VARIANT_CLASSES[item.tone ?? "accent"]}`}>
                <Icon name={item.icon} size={16} />
              </span>
              <span className={`font-semibold ${item.tone === "danger" ? "text-danger" : "text-text"}`}>{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </Popover>
  );
};

export { ActionsDropdown };
export type { ActionItem, ActionsDropdownProps, ActionTone };
