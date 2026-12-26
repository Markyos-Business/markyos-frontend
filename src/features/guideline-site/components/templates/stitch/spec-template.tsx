"use client";

// "Minimal dark" — the designer's third guideline template (Stitch 3_minimal_dark).
//
// A brand spec sheet: a dark ground by design, a quiet top bar with a "Brand
// spec" tag, an opening with two actions (download the assets, copy the link),
// then each section split in two — the number and title in a narrow column at
// the start, the content in the wide one — between hairline rules.

import { sanitizeRichHtml } from "@/lib/safeHtml";
import { Fragment, useState } from "react";
import { LangToggle } from "@/components/ui";
import { SiteMenu } from "../../shared/site-menu";
import { siteCopy } from "../../../utils/site-copy";
import { FlowShell, InsertPoint, SectionHeading, SectionNote } from "../../live/live-edit";
import { SignOffPanel, StatementBand } from "../../content/content";
import { flowLabel } from "../../live/flow-helpers";
import { gBody, gCard, gHero, gSectionTitle } from "../../shared/surface";
import { TemplateProps } from "../../../types";
import { BrandChip, FlowBody, GButton, MONO, PageLinks, STITCH_TITLES, StitchRoot, eyebrowOf, isDivider } from "./shared";

export function SpecTemplate(props: TemplateProps) {
  const { ws, isAr, theme, sections, activeId, scrollTo, sectionIndex, sectionTitle, flow, statementText, attachedSlots, setDownloadOpen, previewLang, setPreviewLang, activePage } = props;

  const copy = siteCopy(ws, isAr ? "ar" : "en");
  const heroTitle = sectionTitle("overview-title", copy.heroTitle);
  const canDownload = attachedSlots.length > 0;
  const [copied, setCopied] = useState(false);

  function copyLink() {
    void navigator.clipboard?.writeText(window.location.href).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    });
  }

  return (
    <StitchRoot props={props} className="flex flex-col">
      <header className="sticky top-0 z-sticky h-16 shrink-0 flex items-center gap-4 px-5 @min-[768px]:px-8" style={{ background: "var(--g-canvas)", boxShadow: "inset 0 -1px 0 var(--g-hairline)" }}>
        <BrandChip props={props} tile={{ background: "var(--g-text)", color: "var(--g-canvas)" }} tileOnDark={theme.isLight} tag={isAr ? "مواصفات الهوية" : "Brand spec"} />
        <nav className="hidden @min-[1024px]:flex items-center gap-6 flex-1 justify-center min-w-0 overflow-hidden">
          {sections.slice(0, 6).map((s) => (
            <button key={s.id} type="button" onClick={() => scrollTo(s.id)} className="text-[13px] cursor-pointer whitespace-nowrap" style={{ color: activeId === s.id ? "var(--g-text)" : "var(--g-text-muted)" }}>
              {isAr ? s.arLabel : s.label}
            </button>
          ))}
          <PageLinks props={props} className="text-[13px] whitespace-nowrap" style={(active) => ({ color: active ? "var(--g-text)" : "var(--g-text-muted)" })} />
        </nav>
        <div className="ms-auto @min-[1024px]:ms-0 flex items-center gap-2">
          <LangToggle value={previewLang} onChange={setPreviewLang} />
          {canDownload && (
            <GButton tone="outline" icon="download" onClick={() => setDownloadOpen(true)} className="hidden @min-[640px]:inline-flex">
              {isAr ? "تحميل الأصول" : "Download assets"}
            </GButton>
          )}
          <SiteMenu className="@min-[1024px]:hidden" ws={ws} isAr={isAr} sections={sections} activeId={activeId} scrollTo={scrollTo} pages={props.pages} activePage={activePage} onDownload={canDownload ? () => setDownloadOpen(true) : undefined} />
        </div>
      </header>

      <div className="flex-1 w-full max-w-[1000px] mx-auto px-5 @min-[768px]:px-8 pb-24">
        {activePage && (
          <h2 dir="auto" className="bidi-auto pt-14 pb-6" style={gHero}>
            {isAr ? activePage.arName : activePage.name}
          </h2>
        )}
        {flow.map((item, i) => {
          const label = flowLabel(item, sectionTitle, STITCH_TITLES, isAr, i);
          return (
            <Fragment key={item.id}>
              <FlowShell flowId={item.id} kind={item.kind} label={label} style={item.style} accent={theme.accent}>
                {item.id === "overview" ? (
                  <div id="overview" className="py-16 flex flex-col gap-5 scroll-mt-20">
                    <span className="self-start px-3 py-1 text-[12px] uppercase" style={{ ...MONO, borderRadius: "var(--g-radius-pill)", boxShadow: "inset 0 0 0 1px var(--g-hairline)", color: "var(--g-text-muted)" }}>
                      <SectionHeading sectionId="overview-eyebrow" as="span" value={sectionTitle("overview-eyebrow", copy.updated || copy.eyebrow)} />
                    </span>
                    <SectionHeading sectionId="overview-title" value={heroTitle} className="bidi-auto" style={gHero} />
                    <SectionNote sectionId="overview" placeholder={isAr ? "أضف سطرًا تمهيديًا" : "Add an opening line"} fallback={copy.openingLine} className="max-w-[62ch]" style={gBody} />
                    <div className="flex flex-wrap gap-2 pt-2">
                      {canDownload && (
                        <GButton tone="light" icon="download" onClick={() => setDownloadOpen(true)}>
                          {isAr ? "تحميل أصول العلامة" : "Download brand assets"}
                        </GButton>
                      )}
                      <GButton tone="outline" icon={copied ? "check" : "link"} onClick={copyLink}>
                        {copied ? (isAr ? "تم النسخ" : "Copied") : isAr ? "نسخ رابط الدليل" : "Copy guide link"}
                      </GButton>
                    </div>
                    {ws.overviewHtml && <div dir="auto" className="bidi-auto stitch-prose p-6 mt-4" style={gCard} dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(ws.overviewHtml) }} />}
                    <SignOffPanel ws={ws} section="overview" isAr={isAr} />
                  </div>
                ) : item.id === "statement" ? (
                  <StatementBand
                    text={statementText}
                    isAr={isAr}
                    className="py-14"
                    style={{ boxShadow: "inset 0 1px 0 var(--g-hairline)" }}
                    textClassName="bidi-auto text-[24px] @min-[768px]:text-[32px] font-semibold leading-[1.3] max-w-[28ch]"
                    textStyle={{ fontFamily: "var(--font-display)", color: "var(--g-text)" }}
                    noteStyle={{ color: "var(--g-text-muted)" }}
                  />
                ) : isDivider(item) ? (
                  <FlowBody item={item} props={props} />
                ) : (
                  <section id={item.id} className="py-14 grid grid-cols-1 @min-[1024px]:grid-cols-12 gap-6 @min-[1024px]:gap-10 scroll-mt-20" style={{ boxShadow: "inset 0 1px 0 var(--g-hairline)" }}>
                    <div className="@min-[1024px]:col-span-4 flex flex-col gap-2 @min-[1024px]:sticky @min-[1024px]:top-24 self-start">
                      <span className="text-[12px] uppercase" style={{ ...MONO, color: "var(--g-text-faint)" }}>
                        {eyebrowOf(item.id, sectionIndex(item.id), isAr)}
                      </span>
                      <SectionHeading sectionId={item.id} value={label} className="bidi-auto" style={gSectionTitle} />
                      <SectionNote sectionId={item.id} style={gBody} />
                    </div>
                    <div className="@min-[1024px]:col-span-8 min-w-0 flex flex-col gap-5">
                      <FlowBody item={item} props={props} />
                    </div>
                  </section>
                )}
              </FlowShell>
              <InsertPoint afterId={item.id} isAr={isAr} after={label} />
            </Fragment>
          );
        })}
      </div>

      <style jsx global>{`
        .stitch-prose h2 { margin: 0 0 12px; font-family: var(--font-display); font-size: var(--g-section-size); font-weight: var(--g-hero-weight); }
        .stitch-prose p { margin: 0 0 14px; font-size: var(--g-body-size); line-height: var(--g-lead); color: var(--g-text-muted); }
        .stitch-prose blockquote { margin: 0 0 14px; padding: 14px 18px; border-inline-start: 2px solid var(--g-accent); background: var(--g-surface-1); }
      `}</style>
    </StitchRoot>
  );
}

SpecTemplate.displayName = "SpecTemplate";
