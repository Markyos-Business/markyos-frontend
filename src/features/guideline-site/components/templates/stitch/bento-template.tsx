"use client";

// "Bold bento" — the designer's second guideline template (Stitch 2_bold_bento).
//
// A brand portal rather than a document: a floating pill bar, then the brand
// filled with its own colour beside the asset kit, and every section after it
// a large white card in one grid — small-tile sections two-up, the rest full
// width. The voice section takes the inverted dark card the comp gives it.

import type { CSSProperties } from "react";
import { sanitizeRichHtml } from "@/lib/safeHtml";
import { LangToggle } from "@/components/ui";
import { SiteMenu } from "../../shared/site-menu";
import { siteCopy } from "../../../utils/site-copy";
import { FlowShell, InsertPoint, SectionHeading, SectionNote } from "../../live/live-edit";
import { SignOffPanel, StatementBand } from "../../content/content";
import { flowLabel } from "../../live/flow-helpers";
import { gBody, gCard, gHero, gLabel, gSectionTitle } from "../../shared/surface";
import { TemplateProps } from "../../../types";
import { BrandChip, FlowBody, GButton, MONO, PageLinks, STITCH_TITLES, StitchRoot, filesLabel, isDivider, kitGroups, num } from "./shared";

/**
 * The dark card the comp gives the voice section. It re-points the page's own
 * variables at the inverted palette, so the shared section body inside draws
 * light-on-dark with no template-specific branch of its own.
 */
const INVERTED = {
  borderRadius: "var(--g-radius-lg)",
  background: "var(--g-invert-bg)",
  color: "var(--g-invert-ink)",
  "--g-text": "var(--g-invert-ink)",
  "--g-text-muted": "color-mix(in srgb, var(--g-invert-ink) 78%, transparent)",
  "--g-text-faint": "color-mix(in srgb, var(--g-invert-ink) 62%, transparent)",
  "--g-card-bg": "color-mix(in srgb, var(--g-invert-ink) 6%, transparent)",
  "--g-plate-bg": "color-mix(in srgb, var(--g-invert-ink) 6%, transparent)",
  "--g-surface-1": "color-mix(in srgb, var(--g-invert-ink) 8%, transparent)",
  "--g-surface-2": "color-mix(in srgb, var(--g-invert-ink) 12%, transparent)",
  "--g-hairline": "var(--g-invert-hairline)",
  "--g-card-shadow": "inset 0 0 0 1px var(--g-invert-hairline)",
  "--g-plate-shadow": "inset 0 0 0 1px var(--g-invert-hairline)",
} as CSSProperties;

/** Sections whose content is a grid of small tiles read better two-up. */
const HALF = new Set(["photography", "patterns", "icons", "app-icon", "social", "voice", "personas"]);

export function BentoTemplate(props: TemplateProps) {
  const { ws, isAr, theme, sections, activeId, scrollTo, sectionIndex, sectionTitle, flow, statementText, attachedSlots, setDownloadOpen, previewLang, setPreviewLang, activePage } = props;

  const copy = siteCopy(ws, isAr ? "ar" : "en");
  const heroTitle = sectionTitle("overview-title", copy.heroTitle);
  const canDownload = attachedSlots.length > 0;
  const groups = kitGroups(ws, attachedSlots, isAr);

  return (
    <StitchRoot props={props} className="flex flex-col">
      <div className="sticky top-0 z-sticky px-4 @min-[768px]:px-8 pt-4">
        <header
          className="max-w-[1160px] mx-auto h-14 flex items-center gap-4 ps-3 pe-2"
          style={{ borderRadius: "var(--g-radius-pill)", background: "var(--g-card-bg)", boxShadow: "inset 0 0 0 1px var(--g-hairline)" }}
        >
          <BrandChip props={props} tile={{ background: "var(--g-accent)", color: "var(--g-accent-ink)", borderRadius: "var(--g-radius-pill)" }} />
          <nav className="hidden @min-[1024px]:flex items-center gap-6 flex-1 justify-center min-w-0 overflow-hidden">
            {sections.slice(0, 6).map((s) => (
              <button key={s.id} type="button" onClick={() => scrollTo(s.id)} className="text-[13px] font-medium cursor-pointer whitespace-nowrap" style={{ color: activeId === s.id ? "var(--g-text)" : "var(--g-text-muted)" }}>
                {isAr ? s.arLabel : s.label}
              </button>
            ))}
            <PageLinks props={props} className="text-[13px] font-medium whitespace-nowrap" style={(active) => ({ color: active ? "var(--g-text)" : "var(--g-text-muted)" })} />
          </nav>
          <div className="ms-auto @min-[1024px]:ms-0 flex items-center gap-2">
            <LangToggle value={previewLang} onChange={setPreviewLang} />
            {canDownload && (
              <GButton tone="outline" icon="download" onClick={() => setDownloadOpen(true)} className="hidden @min-[640px]:inline-flex" >
                {isAr ? "الحقيبة" : "Kit"}
              </GButton>
            )}
            <SiteMenu className="@min-[1024px]:hidden" ws={ws} isAr={isAr} sections={sections} activeId={activeId} scrollTo={scrollTo} pages={props.pages} activePage={activePage} onDownload={canDownload ? () => setDownloadOpen(true) : undefined} />
          </div>
        </header>
      </div>

      <div className="flex-1 w-full max-w-[1120px] mx-auto px-4 @min-[768px]:px-8 py-6">
        {activePage && (
          <h2 dir="auto" className="bidi-auto mb-6" style={gHero}>
            {isAr ? activePage.arName : activePage.name}
          </h2>
        )}
        <div className="grid grid-cols-1 @min-[1024px]:grid-cols-12 gap-4 items-start pb-24">
          {flow.map((item, i) => {
            const label = flowLabel(item, sectionTitle, STITCH_TITLES, isAr, i);
            const span = isDivider(item) || item.id === "overview" || item.id === "statement" || !HALF.has(item.id) ? "@min-[1024px]:col-span-12" : "@min-[1024px]:col-span-6";
            const inverted = item.id === "voice";
            return (
              <div key={item.id} className={`min-w-0 ${span}`}>
                <FlowShell flowId={item.id} kind={item.kind} label={label} style={item.style} accent={theme.accent}>
                  {item.id === "overview" ? (
                    <div id="overview" className="grid grid-cols-1 @min-[1024px]:grid-cols-12 gap-4 scroll-mt-24">
                      <div className={`${groups.length > 0 ? "@min-[1024px]:col-span-8" : "@min-[1024px]:col-span-12"} p-8 flex flex-col gap-4 min-h-[300px]`} style={{ background: "var(--g-accent)", color: "var(--g-accent-ink)", borderRadius: "var(--g-radius-lg)" }}>
                        <span className="self-start px-3 py-1" style={{ ...gLabel, ...MONO, borderRadius: "var(--g-radius-pill)", background: "color-mix(in srgb, var(--g-accent-ink) 16%, transparent)" }}>
                          <SectionHeading sectionId="overview-eyebrow" as="span" value={sectionTitle("overview-eyebrow", copy.eyebrow)} />
                        </span>
                        <SectionHeading sectionId="overview-title" value={heroTitle} className="bidi-auto mt-auto" style={{ ...gHero, color: "var(--g-accent-ink)" }} />
                        <SectionNote sectionId="overview" placeholder={isAr ? "أضف سطرًا تمهيديًا" : "Add an opening line"} fallback={copy.openingLine} className="max-w-[60ch] text-[15px] leading-[1.6]" style={{ color: "var(--g-accent-ink)", opacity: 0.86 }} />
                      </div>
                      {groups.length > 0 && (
                        <div className="@min-[1024px]:col-span-4 p-6 flex flex-col gap-3" style={gCard}>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[16px] font-bold">{isAr ? "حقيبة الأصول" : "Asset kit"}</span>
                            {copy.updated && <span className="px-2 py-0.5 text-[12px]" style={{ borderRadius: "var(--g-radius-pill)", background: "var(--g-accent-soft)", color: "var(--g-accent-on-soft)" }}>{copy.updated}</span>}
                          </div>
                          {groups.map((g) => (
                            <div key={g.key} className="flex items-center justify-between gap-2 px-3 py-3" style={{ borderRadius: "var(--g-radius-md)", background: "var(--g-surface-1)" }}>
                              <span dir="auto" className="text-[13px] font-semibold truncate">{g.label}</span>
                              <span className="text-[12px] shrink-0" style={{ ...MONO, color: "var(--g-text-faint)" }}>{filesLabel(g.value, isAr)}</span>
                            </div>
                          ))}
                          {canDownload && (
                            <GButton icon="download" onClick={() => setDownloadOpen(true)} className="w-full mt-auto">
                              {isAr ? "تحميل الكل دفعة واحدة" : "Download everything"}
                            </GButton>
                          )}
                        </div>
                      )}
                      {ws.overviewHtml && <div dir="auto" className="bidi-auto stitch-prose @min-[1024px]:col-span-12 p-6" style={gCard} dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(ws.overviewHtml) }} />}
                      <div className="@min-[1024px]:col-span-12">
                        <SignOffPanel ws={ws} section="overview" isAr={isAr} />
                      </div>
                    </div>
                  ) : item.id === "statement" ? (
                    <StatementBand
                      text={statementText}
                      isAr={isAr}
                      className="p-8 @min-[768px]:p-10"
                      style={{ background: "var(--g-invert-bg)", borderRadius: "var(--g-radius-lg)" }}
                      textClassName="bidi-auto text-[24px] @min-[768px]:text-[30px] font-bold leading-[1.3] max-w-[26ch]"
                      textStyle={{ fontFamily: "var(--font-display)", color: "var(--g-invert-ink)" }}
                      noteStyle={{ color: "var(--g-invert-ink)", opacity: 0.75 }}
                    />
                  ) : isDivider(item) ? (
                    <FlowBody item={item} props={props} />
                  ) : (
                    <section
                      id={item.id}
                      className="p-6 @min-[768px]:p-7 flex flex-col gap-5 scroll-mt-24"
                      style={inverted ? INVERTED : gCard}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex flex-col gap-1 min-w-0">
                          <SectionHeading sectionId={item.id} value={label} className="bidi-auto" style={gSectionTitle} />
                          <SectionNote sectionId={item.id} className="max-w-[62ch]" style={gBody} />
                        </div>
                        <span className="text-[12px] shrink-0" style={{ ...MONO, color: "var(--g-text-faint)" }}>
                          {num(sectionIndex(item.id))}
                        </span>
                      </div>
                      <FlowBody item={item} props={props} />
                    </section>
                  )}
                </FlowShell>
                <InsertPoint afterId={item.id} isAr={isAr} after={label} />
              </div>
            );
          })}
        </div>
      </div>

      <style jsx global>{`
        .stitch-prose h2 { margin: 0 0 12px; font-family: var(--font-display); font-size: var(--g-section-size); font-weight: var(--g-hero-weight); }
        .stitch-prose p { margin: 0 0 14px; font-size: var(--g-body-size); line-height: var(--g-lead); color: var(--g-text-muted); }
        .stitch-prose blockquote { margin: 0 0 14px; padding: 14px 18px; border-inline-start: 2px solid var(--g-accent); background: var(--g-surface-1); }
      `}</style>
    </StitchRoot>
  );
}

BentoTemplate.displayName = "BentoTemplate";
