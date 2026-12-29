"use client";

// "Presentation" — the designer's fourth guideline template (Stitch 4_presentation_slides).
//
// The guideline as a talk: a dark stage, a floating toolbar (jump to a section,
// "01 / 08", previous and next), and every section a large rounded slide. The
// cover is the brand's own colour with the headline at its foot and a photo
// beside it. Unlike Deck, slides are not fixed 1920×1080 frames: each grows to
// fit its section, so nothing a studio writes is ever cut off.

import { sanitizeRichHtml } from "@/lib/safeHtml";
import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { Icon, LangToggle } from "@/components/ui";
import { siteCopy } from "../../../utils/site-copy";
import { FlowShell, InsertPoint, SectionHeading, SectionNote } from "../../live/live-edit";
import { SignOffPanel, StatementBand } from "../../content/content";
import { flowLabel } from "../../live/flow-helpers";
import { gBody, gHero, gSectionTitle } from "../../shared/surface";
import { TemplateProps } from "../../../types";
import { FlowBody, GButton, MONO, PageLinks, STITCH_TITLES, StitchRoot, isDivider, num } from "./shared";

export function SlidesTemplate(props: TemplateProps) {
  const { ws, isAr, theme, activeId, scrollTo, sectionTitle, flow, statementText, attachedSlots, photoAssets, setDownloadOpen, previewLang, setPreviewLang, activePage } = props;

  const copy = siteCopy(ws, isAr ? "ar" : "en");
  const heroTitle = sectionTitle("overview-title", copy.heroTitle);
  const canDownload = attachedSlots.length > 0;
  const photo = photoAssets[0];
  const [jumpOpen, setJumpOpen] = useState(false);

  const slides = useMemo(() => flow.filter((f) => !isDivider(f)), [flow]);
  const total = slides.length;
  const current = Math.max(0, slides.findIndex((s) => s.id === activeId));
  const counter = `${num(current + 1)} / ${num(total)}`;

  const step = useCallback(
    (delta: 1 | -1) => {
      const next = slides[current + delta];
      if (next) scrollTo(next.id);
    },
    [slides, current, scrollTo]
  );

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      // Never take a key someone is typing with: this is also the editing canvas.
      const el = document.activeElement as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const forward = isAr ? "ArrowLeft" : "ArrowRight";
      const back = isAr ? "ArrowRight" : "ArrowLeft";
      if (e.key === "Escape") setJumpOpen(false);
      else if (e.key === forward || e.key === "PageDown") {
        e.preventDefault();
        step(1);
      } else if (e.key === back || e.key === "PageUp") {
        e.preventDefault();
        step(-1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, isAr]);

  const labelOf = (id: string) => {
    const i = flow.findIndex((f) => f.id === id);
    return i < 0 ? "" : flowLabel(flow[i], sectionTitle, STITCH_TITLES, isAr, i);
  };

  const toolButton = "h-9 w-9 grid place-items-center cursor-pointer shrink-0";

  return (
    <StitchRoot props={props} className="flex flex-col">
      <div className="sticky top-0 z-sticky px-4 pt-4">
        <div
          className="relative max-w-[1100px] mx-auto flex items-center gap-2 p-2 flex-wrap"
          style={{ borderRadius: "var(--g-radius-lg)", background: "var(--g-surface-1)", boxShadow: "inset 0 0 0 1px var(--g-hairline)" }}
        >
          <button
            type="button"
            onClick={() => setJumpOpen((o) => !o)}
            aria-expanded={jumpOpen}
            className="h-9 px-3 flex items-center gap-2 text-[13px] font-semibold cursor-pointer min-w-0 max-w-[260px]"
            style={{ borderRadius: "var(--g-radius-md)", background: "var(--g-surface-2)" }}
          >
            <span style={{ ...MONO, color: "var(--g-text-faint)" }}>{num(current + 1)}</span>
            <span dir="auto" className="truncate">{slides[current] ? labelOf(slides[current].id) : ws.name}</span>
            <Icon name="angle-down" size={16} />
          </button>
          {jumpOpen && (
            <div className="absolute top-full mt-2 start-2 z-popover w-[280px] max-h-[60vh] overflow-y-auto p-1.5 flex flex-col" style={{ borderRadius: "var(--g-radius-md)", background: "var(--g-surface-1)", boxShadow: "inset 0 0 0 1px var(--g-hairline), 0 16px 32px rgba(0,0,0,.35)" }}>
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setJumpOpen(false);
                    scrollTo(s.id);
                  }}
                  className="flex items-center gap-2 px-3 py-2 text-start text-[13px] cursor-pointer"
                  style={{ borderRadius: "var(--g-radius-sm)", background: i === current ? "var(--g-surface-2)" : "transparent" }}
                >
                  <span style={{ ...MONO, color: "var(--g-text-faint)" }}>{num(i + 1)}</span>
                  <span dir="auto" className="truncate">{labelOf(s.id)}</span>
                </button>
              ))}
              <PageLinks props={props} className="px-3 py-2 text-[13px]" style={(active) => ({ color: active ? "var(--g-text)" : "var(--g-text-muted)" })} />
            </div>
          )}

          <span className="ms-auto text-[13px] px-2" style={{ ...MONO, color: "var(--g-text-faint)" }}>{counter}</span>
          <button type="button" onClick={() => step(-1)} aria-label={isAr ? "الشريحة السابقة" : "Previous slide"} className={toolButton} style={{ borderRadius: "var(--g-radius-md)" }}>
            <Icon name="angle-left" size={18} />
          </button>
          <button type="button" onClick={() => step(1)} aria-label={isAr ? "الشريحة التالية" : "Next slide"} className={toolButton} style={{ borderRadius: "var(--g-radius-md)" }}>
            <Icon name="angle-right" size={18} />
          </button>
          <LangToggle value={previewLang} onChange={setPreviewLang} />
          {canDownload && (
            <GButton tone="accent" icon="download" onClick={() => setDownloadOpen(true)} className="h-9">
              {isAr ? "الأصول" : "Assets"}
            </GButton>
          )}
        </div>
      </div>

      <div className="flex-1 w-full max-w-[1100px] mx-auto px-4 py-8 flex flex-col gap-6 pb-[30vh]">
        {activePage && (
          <h2 dir="auto" className="bidi-auto" style={gHero}>
            {isAr ? activePage.arName : activePage.name}
          </h2>
        )}
        {flow.map((item, i) => {
          const label = flowLabel(item, sectionTitle, STITCH_TITLES, isAr, i);
          const index = slides.findIndex((s) => s.id === item.id);
          const tag = <span className="text-[13px]" style={{ ...MONO, opacity: 0.75 }}>{num(index + 1)} / {num(total)}</span>;
          return (
            <Fragment key={item.id}>
              <FlowShell flowId={item.id} kind={item.kind} label={label} style={item.style} accent={theme.accent}>
                {item.id === "overview" ? (
                  <div id="overview" className="min-h-[min(78vh,680px)] p-8 @min-[768px]:p-12 flex flex-col gap-6 scroll-mt-24" style={{ borderRadius: "var(--g-radius-lg)", background: "var(--g-accent)", color: "var(--g-accent-ink)" }}>
                    {tag}
                    <div className="mt-auto grid grid-cols-1 @min-[1024px]:grid-cols-2 gap-8 items-end">
                      <div className="flex flex-col gap-3">
                        <SectionHeading sectionId="overview-eyebrow" as="span" value={sectionTitle("overview-eyebrow", copy.eyebrow)} className="text-[13px] font-semibold" style={{ opacity: 0.8 }} />
                        <SectionHeading sectionId="overview-title" value={heroTitle} className="bidi-auto" style={{ ...gHero, color: "var(--g-accent-ink)" }} />
                        <SectionNote sectionId="overview" placeholder={isAr ? "أضف سطرًا تمهيديًا" : "Add an opening line"} fallback={copy.openingLine} className="max-w-[52ch] text-[15px] leading-[1.6]" style={{ color: "var(--g-accent-ink)", opacity: 0.86 }} />
                      </div>
                      {photo && (
                        // eslint-disable-next-line @next/next/no-img-element -- brand photography from the studio's own storage
                        <img src={photo.url} alt="" className="w-full aspect-[4/3] object-cover" style={{ borderRadius: "var(--g-radius-md)" }} />
                      )}
                    </div>
                    {ws.overviewHtml && <div dir="auto" className="bidi-auto stitch-slide-prose" dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(ws.overviewHtml) }} />}
                    <SignOffPanel ws={ws} section="overview" isAr={isAr} />
                  </div>
                ) : item.id === "statement" ? (
                  <StatementBand
                    text={statementText}
                    isAr={isAr}
                    className="min-h-[min(60vh,520px)] p-8 @min-[768px]:p-12 flex flex-col justify-center"
                    style={{ borderRadius: "var(--g-radius-lg)", background: "var(--g-accent)" }}
                    textClassName="bidi-auto text-[28px] @min-[768px]:text-[40px] font-bold leading-[1.25] max-w-[24ch]"
                    textStyle={{ fontFamily: "var(--font-display)", color: "var(--g-accent-ink)" }}
                    noteStyle={{ color: "var(--g-accent-ink)", opacity: 0.8 }}
                  />
                ) : isDivider(item) ? (
                  <FlowBody item={item} props={props} />
                ) : (
                  <section
                    id={item.id}
                    className="min-h-[min(70vh,600px)] p-8 @min-[768px]:p-12 flex flex-col gap-6 scroll-mt-24"
                    style={{ borderRadius: "var(--g-radius-lg)", background: "var(--g-surface-1)", boxShadow: "inset 0 0 0 1px var(--g-hairline)" }}
                  >
                    <div className="flex items-start justify-between gap-4" style={{ color: "var(--g-text-faint)" }}>
                      {tag}
                    </div>
                    <div className="flex flex-col gap-2">
                      <SectionHeading sectionId={item.id} value={label} className="bidi-auto" style={{ ...gSectionTitle, fontSize: "calc(var(--g-section-size) * 1.25)" }} />
                      <SectionNote sectionId={item.id} className="max-w-[64ch]" style={gBody} />
                    </div>
                    <FlowBody item={item} props={props} />
                  </section>
                )}
              </FlowShell>
              <InsertPoint afterId={item.id} isAr={isAr} after={label} />
            </Fragment>
          );
        })}
      </div>

      <style jsx global>{`
        .stitch-slide-prose p { margin: 0 0 12px; font-size: var(--g-body-size); line-height: var(--g-lead); opacity: 0.86; }
        .stitch-slide-prose h2 { margin: 0 0 10px; font-family: var(--font-display); font-size: var(--g-section-size); font-weight: var(--g-hero-weight); }
      `}</style>
    </StitchRoot>
  );
}

SlidesTemplate.displayName = "SlidesTemplate";
