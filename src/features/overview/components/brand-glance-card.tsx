"use client";

import { colorRoleName, colorUsage } from "@/lib/data/colorRoles";
import type { ColorRole } from "@/types";
import Link from "next/link";
import type { ReactNode } from "react";
import { BrandMark, CopyButton, DashboardCard, cellClasses, rowClasses, useTheme } from "@/components/ui";
import type { OverviewCopy } from "../copy";
import { glanceSlots, pick } from "../logic";
import type { Glance } from "../types";

type Slot = keyof ReturnType<typeof glanceSlots>;

/**
 * The brand as it stands: positioning, voice, audience, colours, logos and
 * typefaces, all from stored data.
 *
 * `project` (studio, freelancer: "The brand so far") shows every slot; an
 * empty one says where it comes from and links there. `home` (company:
 * "Brand at a glance") is read-only and shows only what exists, with each
 * colour's HEX one click from the clipboard.
 */
export function BrandGlanceCard({
  glance,
  mode,
  slug,
  copy,
  isAr,
  links = true,
}: {
  glance: Glance | null;
  mode: "project" | "home";
  slug: string;
  copy: OverviewCopy;
  isAr: boolean;
  /** Whether the reader can open the brand's pages (not a client). */
  links?: boolean;
}) {
  const { resolved } = useTheme();
  const has = glanceSlots(glance);
  // The project's four (Stitch c1): logos and typefaces join once there is one.
  const shown = (s: Slot) => has[s] || (mode === "project" && s !== "logos" && s !== "typefaces");
  if (!Object.values(has).some(Boolean) && !glance?.keyTerms?.length && mode === "home") return null;
  const c = copy.soFar;
  const strategy = `/w/${slug}/strategy/positioning`;
  const identity = `/w/${slug}/visual-identity`;

  const empty = (text: string, href: string, go: string) => (
    <>
      <p className="text-pretty text-body text-text-muted">{text}</p>
      {links && (
        <Link href={href} className="mk-linkbtn self-start text-body font-semibold text-text">
          {go}
        </Link>
      )}
    </>
  );

  /** One cell of the hairline grid; a cell still waiting for its content is on the quiet fill. */
  const cell = (slot: Slot, title: string, body: ReactNode) => (
    <article className={`flex min-w-0 flex-col gap-space-2 p-space-8 sm:last:odd:col-span-2 ${has[slot] ? "bg-surface-0" : "bg-canvas"}`}>
      <h3 className="text-caption font-semibold text-text-faint">{title}</h3>
      {body}
    </article>
  );
  const words = (value: { en: string; ar: string }) => <p dir="auto" className="bidi-auto text-pretty text-body text-text">{pick(value, isAr)}</p>;

  return (
    <DashboardCard
      title={mode === "project" ? c.title : c.glanceTitle}
      variant="plain"
      actions={mode === "project" ? <Link href={strategy} className="mk-linkbtn text-caption font-semibold text-text">{c.edit}</Link> : undefined}
    >
      <div className="grid grid-cols-1 gap-px overflow-hidden rounded-card border border-hairline bg-hairline sm:grid-cols-2">
        {shown("positioning") &&
          cell(
            "positioning",
            c.positioning,
            has.positioning && glance ? (
              words(glance.positioning)
            ) : (
              empty(c.empty.positioning, strategy, c.goTo.strategy)
            ),
          )}
        {shown("voice") &&
          cell(
            "voice",
            c.voice,
            has.voice && glance ? (
              <p className="text-pretty text-body text-text">{glance.voice.map((v) => pick(v, isAr)).filter(Boolean).join(isAr ? "، " : ", ")}</p>
            ) : (
              empty(c.empty.voice, `/w/${slug}/strategy/tone`, c.goTo.strategy)
            ),
          )}
        {shown("audience") &&
          cell(
            "audience",
            c.audience,
            has.audience && glance ? (
              <div className="flex flex-col gap-space-1">
                {pick(glance.audience, isAr) && words(glance.audience)}
                {glance.audience.personas > 0 && <p className="text-caption text-text-muted">{c.personas(glance.audience.personas)}</p>}
              </div>
            ) : (
              empty(c.empty.audience, `/w/${slug}/strategy/audience`, c.goTo.strategy)
            ),
          )}
        {shown("colors") &&
          cell(
            "colors",
            c.colors,
            has.colors && glance ? (
              <ul className="flex flex-wrap gap-space-4">
                {glance.colors.map((color) => (
                  <li key={`${color.hex}-${color.name}`} className="flex items-center gap-space-3">
                    <span
                      aria-hidden
                      // The brand's own colour is data, so it stays inline.
                      className="size-8 shrink-0 rounded-control shadow-[inset_0_0_0_1px_var(--chip-edge)]"
                      style={{ background: color.hex }}
                    />
                    <span className="flex flex-col">
                      <span dir="auto" className="bidi-auto text-caption text-text">{color.name}</span>
                      <bdi dir="ltr" className="text-caption tabular-nums text-text-muted">{color.hex.toUpperCase()}</bdi>
                      {(color.role || colorUsage(color, isAr)) && (
                        <span dir="auto" className="bidi-auto text-caption text-text-muted" data-color-usage>
                          {[colorRoleName(color.role as ColorRole, isAr), colorUsage(color, isAr)].filter(Boolean).join(" · ")}
                        </span>
                      )}
                    </span>
                    {mode === "home" && (
                      <CopyButton
                        variant="ghost"
                        size="xs"
                        text={color.hex.toUpperCase()}
                        aria-label={c.copyHex(color.hex.toUpperCase())}
                        copiedMessage={c.copiedHex(color.hex.toUpperCase())}
                      />
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              empty(c.empty.colors, `${identity}?tab=color`, c.goTo.identity)
            ),
          )}
        {shown("logos") &&
          cell(
            "logos",
            c.logos,
            has.logos && glance ? (
              <ul className="flex flex-wrap gap-space-4">
                {glance.logos.map((logo) => (
                  <li key={logo.slot} className="grid h-14 min-w-14 place-items-center rounded-lg bg-surface-2 px-space-4">
                    <BrandMark src={logo.url} alt={logo.slot} onDark={resolved === "dark"} plate className="h-8 w-auto max-w-32" fallbackSize={16} />
                  </li>
                ))}
              </ul>
            ) : (
              empty(c.empty.logos, `${identity}?tab=logo`, c.goTo.identity)
            ),
          )}
        {shown("typefaces") &&
          cell(
            "typefaces",
            c.typefaces,
            has.typefaces && glance ? (
              <dl className="grid grid-cols-[auto_1fr] gap-x-space-5 gap-y-space-1 text-body">
                {glance.typefaces.latin && (
                  <>
                    <dt className="text-text-muted">{c.latin}</dt>
                    <dd dir="ltr" className="text-text">{glance.typefaces.latin}</dd>
                  </>
                )}
                {glance.typefaces.arabic && (
                  <>
                    <dt className="text-text-muted">{c.arabic}</dt>
                    <dd dir="ltr" className="text-text">{glance.typefaces.arabic}</dd>
                  </>
                )}
              </dl>
            ) : (
              empty(c.empty.typefaces, `${identity}?tab=typography`, c.goTo.identity)
            ),
          )}
      </div>
      {mode === "home" && !!glance?.keyTerms?.length && (
        <div className="mt-space-8 flex flex-col gap-space-2">
          <h3 id="overview-key-terms" className="text-caption text-text-muted">{copy.keyTerms.title}</h3>
          {/* Read-only here; the brand's words are edited in Strategy → Personality & tone. */}
          <div className="mk-no-hover overflow-x-auto">
            <table aria-labelledby="overview-key-terms" className="w-full text-start text-body">
              <thead>
                <tr className="text-caption text-text-muted">
                  <th scope="col" className="px-space-6 py-space-3 text-start font-normal">{copy.keyTerms.say}</th>
                  <th scope="col" className="px-space-6 py-space-3 text-start font-normal">{copy.keyTerms.arabic}</th>
                  <th scope="col" className="px-space-6 py-space-3 text-start font-normal">{copy.keyTerms.avoid}</th>
                </tr>
              </thead>
              <tbody>
                {glance.keyTerms.map((t, i) => (
                  <tr key={i} className={rowClasses}>
                    <td dir="ltr" lang="en" className={`${cellClasses} font-semibold text-text`}>{t.say}</td>
                    <td dir="rtl" lang="ar" className={`${cellClasses} text-text`}>{t.sayAr}</td>
                    <td dir="auto" className={`${cellClasses} text-text-muted line-through`}>{t.avoid}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardCard>
  );
}
