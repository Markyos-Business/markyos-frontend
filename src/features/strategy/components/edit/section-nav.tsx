"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Badge, Button, Icon, SelectInput } from "@/components/ui";
import type { Lang } from "@/types";
import { strategySectionHref, type SectionKey, type StrategyMode, type StrategySection } from "../../constants";
import { strategyCopy } from "../../copy";
import { AddSectionDialog } from "./add-section-dialog";

/**
 * The Strategy sections (review item 4): ten sections are too many for a row
 * of tabs (it wrapped onto two lines), so they are a list of links beside the
 * section being edited, each with its own address. From 1024px up the list is
 * vertical; below it the kit's dropdown names the current section and jumps
 * to another (UX audit F7: a sideways strip hid most sections off screen).
 *
 * Links, not tabs: each one goes to a page. The current one carries
 * aria-current="page". Arrow keys move between them, Home and End jump to
 * the ends, Tab leaves the list.
 */
export function StrategySectionNav({
  wsId,
  slug,
  sections,
  current,
  empty,
  toWrite,
  lang,
  isAr,
  canEdit = true,
  mode = "edit",
}: {
  wsId: string;
  slug: string;
  /** Every section in order, the brand's own after the built-in ones. */
  sections: StrategySection[];
  current: SectionKey;
  empty: Record<SectionKey, boolean>;
  /** Fields written only in the other language, per section, in the language being edited. */
  toWrite: Record<SectionKey, number>;
  /** The language being edited. */
  lang: Lang;
  isAr: boolean;
  /** False for someone who only reads the strategy: no Add section. */
  canEdit?: boolean;
  /** Read keeps the reader in Read mode from section to section. */
  mode?: StrategyMode;
}) {
  const c = strategyCopy(isAr).sections;
  const list = useRef<HTMLOListElement>(null);
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const custom = strategyCopy(isAr).custom;
  const label = (t: StrategySection) => (isAr ? t.arLabel : t.label) || custom.unnamed;
  const options = sections.map((t, i) => {
    const name = `${i + 1}. ${label(t)}`;
    const note = (toWrite[t.key] ?? 0) > 0 ? c.toWrite(toWrite[t.key], c.language[lang]) : empty[t.key] ? c.empty : "";
    return { value: t.key, label: note ? `${name} · ${note}` : name };
  });

  function onKeyDown(event: React.KeyboardEvent<HTMLOListElement>) {
    const links = [...(list.current?.querySelectorAll<HTMLAnchorElement>("a") ?? [])];
    const at = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (at < 0) return;
    // Sideways arrows follow the reading direction: right in English, left in Arabic.
    const forward = ["ArrowDown", isAr ? "ArrowLeft" : "ArrowRight"];
    const back = ["ArrowUp", isAr ? "ArrowRight" : "ArrowLeft"];
    let next = -1;
    if (forward.includes(event.key)) next = Math.min(links.length - 1, at + 1);
    else if (back.includes(event.key)) next = Math.max(0, at - 1);
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = links.length - 1;
    if (next < 0) return;
    event.preventDefault();
    links[next].focus();
  }

  return (
    <nav aria-label={c.nav} className="min-w-0 lg:sticky lg:top-0 lg:self-start lg:rounded-card lg:border lg:border-hairline lg:bg-canvas lg:p-space-3">
      <span aria-hidden className="hidden px-space-3 pb-space-3 pt-space-2 text-caption font-semibold text-text-faint lg:block">{c.nav} ({sections.length})</span>
      <SelectInput
        className="lg:hidden"
        aria-label={c.nav}
        value={current}
        options={options}
        onChange={(key) => router.push(strategySectionHref(slug, key as SectionKey, mode))}
      />
      <ol
        ref={list}
        onKeyDown={onKeyDown}
        className="mk-no-hover hidden flex-col gap-space-1 lg:flex"
      >
        {sections.map((t, i) => {
          const on = t.key === current;
          return (
            <li key={t.key} className="shrink-0">
              <Link
                href={strategySectionHref(slug, t.key, mode)}
                aria-current={on ? "page" : undefined}
                // button-audit-ignore: a link in the sections list, drawn as a nav item
                className={`flex min-h-ctl-md items-center gap-space-2 rounded-control border px-space-3 py-space-2 text-body font-semibold ${
                  on ? "border-hairline bg-surface-0 text-text" : "border-transparent text-text-muted"
                }`}
              >
                <span aria-hidden className="shrink-0 tabular-nums">{i + 1}.</span>
                {/* Wrapped, never cut ("Target audience & perso…"). */}
                <span dir="auto" className="bidi-auto min-w-0 flex-1">{label(t)}</span>
                {(toWrite[t.key] ?? 0) > 0 && (
                  // A count, not a dot: the dot says "nothing here", this says
                  // "written in the other language, not yet in this one" — so
                  // it wins over the dot, which would call that section empty.
                  <span role="img" aria-label={c.toWrite(toWrite[t.key], c.language[lang])} title={c.toWrite(toWrite[t.key], c.language[lang])}>
                    <Badge tone="warning" size="sm">{toWrite[t.key]}</Badge>
                  </span>
                )}
                {empty[t.key] && !toWrite[t.key] && (
                  <span
                    role="img"
                    aria-label={c.empty}
                    title={c.empty}
                    className="size-1.5 shrink-0 rounded-full shadow-[inset_0_0_0_1.5px_var(--text-faint)]"
                  />
                )}
              </Link>
            </li>
          );
        })}
      </ol>
      {/* Outside the list: it adds a section rather than going to one. */}
      {canEdit && <div className="mt-space-3 lg:pt-space-3 lg:shadow-rule-t">
        <Button variant="ghost" size="sm" icon={<Icon name="plus" size={16} />} className="lg:w-full lg:border lg:border-dashed lg:border-text-faint" onClick={() => setAdding(true)}>
          {custom.add}
        </Button>
      </div>}
      {adding && <AddSectionDialog wsId={wsId} slug={slug} lang={lang} isAr={isAr} onClose={() => setAdding(false)} />}
    </nav>
  );
}
