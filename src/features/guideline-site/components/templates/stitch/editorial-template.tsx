"use client";

// "Editorial" — the designer's first guideline template (Stitch 1_editorial).
//
// A reference guide you read down: a top bar with the brand and the asset
// centre, a contents column with the package summary beside the page, and an
// opening spread — the headline beside a photograph, four quick cards into the
// core sections — before each section opens on a small accent eyebrow
// ("02 · Logo system") over a rule.

import { sanitizeRichHtml } from "@/lib/safeHtml";
import { Fragment } from "react";
import { Icon, LangToggle } from "@/components/ui";
import { SiteMenu } from "../../shared/site-menu";
import { siteCopy } from "../../../utils/site-copy";
import { FlowShell, InsertPoint, SectionHeading, SectionNote } from "../../live/live-edit";
import { SignOffPanel, StatementBand } from "../../content/content";
import { flowLabel } from "../../live/flow-helpers";
import { gBody, gCard, gHero, gLabel, gSectionTitle } from "../../shared/surface";
import { TemplateProps } from "../../../types";
import { BrandChip, FlowBody, GButton, MONO, PageLinks, STITCH_TITLES, StitchRoot, filesLabel, eyebrowOf, isDivider, num } from "./shared";

/** The four cards under the opening spread, when their section is on the page. */
const QUICK: { id: string; icon: string; en: string; ar: string }[] = [
  { id: "logo", icon: "shield-alt", en: "Logo system", ar: "نظام الشعار" },
  { id: "color", icon: "palette", en: "Colour palette", ar: "لوحة الألوان" },
  { id: "typography", icon: "font", en: "Type lab", ar: "مختبر الخطوط" },
  { id: "photography", icon: "image", en: "Photography", ar: "التصوير والملحقات" },
];

export function EditorialTemplate(props: TemplateProps) {
  const { ws, isAr, theme, sections, activeId, scrollTo, sectionIndex, sectionTitle, flow, statementText, attachedSlots, photoAssets, setDownloadOpen, previewLang, setPreviewLang, activePage } = props;

  const copy = siteCopy(ws, isAr ? "ar" : "en");
  const heroTitle = sectionTitle("overview-title", copy.heroTitle);
  const canDownload = attachedSlots.length > 0;
  const fileCount = ws.assets.length + attachedSlots.length;
  const photo = photoAssets[0];
  const onPage = new Set(sections.map((s) => s.id));

  const quickMeta: Record<string, string> = {
    logo: isAr ? `${attachedSlots.length} نسخ + شبكة الأمان` : `${attachedSlots.length} versions + clearspace`,
    color: "HEX · RGB · CMYK",
    typography: (isAr ? ws.typography.arabicFamily : ws.typography.latinFamily) || (isAr ? "تجربة كتابة مباشرة" : "Try it live"),
    photography: isAr ? `${photoAssets.length} صورة` : `${photoAssets.length} photos`,
  };

  return (
    <StitchRoot props={props} className="flex flex-col">
      <header
        className="sticky top-0 z-sticky h-16 shrink-0 flex items-center gap-3 px-5 @min-[768px]:px-8"
        style={{ background: "var(--g-canvas)", boxShadow: "inset 0 -1px 0 var(--g-hairline)" }}
      >
        <BrandChip props={props} sub={copy.subtitle} />
        <div className="ms-auto flex items-center gap-2">
          <LangToggle value={previewLang} onChange={setPreviewLang} />
          {canDownload && (
            <GButton tone="outline" icon="download" onClick={() => setDownloadOpen(true)} className="hidden @min-[640px]:inline-flex">
              {isAr ? "مركز الملحقات" : "Asset centre"}
            </GButton>
          )}
          <SiteMenu className="@min-[1024px]:hidden" ws={ws} isAr={isAr} sections={sections} activeId={activeId} scrollTo={scrollTo} pages={props.pages} activePage={activePage} onDownload={canDownload ? () => setDownloadOpen(true) : undefined} />
        </div>
      </header>

      <div className="flex-1 w-full max-w-[1280px] mx-auto px-5 @min-[768px]:px-8 py-8 flex gap-8 items-start">
        <main className="flex-1 min-w-0 flex flex-col pb-24">
          {activePage && (
            <h2 dir="auto" className="bidi-auto mb-8" style={gHero}>
              {isAr ? activePage.arName : activePage.name}
            </h2>
          )}
          {flow.map((item, i) => {
            const label = flowLabel(item, sectionTitle, STITCH_TITLES, isAr, i);
            return (
              <Fragment key={item.id}>
                <FlowShell flowId={item.id} kind={item.kind} label={label} style={item.style} accent={theme.accent}>
                  {item.id === "overview" ? (
                    <div id="overview" className="flex flex-col gap-6 scroll-mt-24 pb-12">
                      <div className="grid grid-cols-1 @min-[1024px]:grid-cols-[minmax(0,1fr)_minmax(0,360px)] gap-8 items-center">
                        <div className="flex flex-col gap-4">
                          <span className="self-start inline-flex items-center gap-2 px-3 py-1" style={{ ...gLabel, borderRadius: "var(--g-radius-pill)", background: "var(--g-accent-soft)", color: "var(--g-accent-on-soft)" }}>
                            <span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--g-accent)" }} />
                            <SectionHeading sectionId="overview-eyebrow" as="span" value={sectionTitle("overview-eyebrow", copy.updated ? `${copy.eyebrow} · ${copy.updated}` : copy.eyebrow)} />
                          </span>
                          <SectionHeading sectionId="overview-title" value={heroTitle} className="bidi-auto" style={gHero} />
                          <SectionNote sectionId="overview" placeholder={isAr ? "أضف سطرًا تمهيديًا" : "Add an opening line"} fallback={copy.openingLine} className="max-w-[60ch]" style={gBody} />
                        </div>
                        {photo && (
                          <figure className="relative overflow-hidden aspect-[4/3]" style={{ borderRadius: "var(--g-radius-lg)", boxShadow: "inset 0 0 0 1px var(--g-hairline)" }}>
                            {/* eslint-disable-next-line @next/next/no-img-element -- brand photography from the studio's own storage */}
                            <img src={photo.url} alt="" className="w-full h-full object-cover" />
                            <figcaption className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 px-3 py-2" style={{ borderRadius: "var(--g-radius-md)", background: "var(--g-canvas)", color: "var(--g-text)" }}>
                              <span className="text-[12px] font-semibold truncate">{isAr ? "التوجيه البصري المعتمد" : "Approved visual direction"}</span>
                            </figcaption>
                          </figure>
                        )}
                      </div>

                      {QUICK.some((q) => onPage.has(q.id)) && (
                        <div className="grid grid-cols-2 @min-[1024px]:grid-cols-4 gap-3">
                          {QUICK.filter((q) => onPage.has(q.id)).map((q) => (
                            <button key={q.id} type="button" onClick={() => scrollTo(q.id)} className="p-4 flex flex-col items-start gap-3 text-start cursor-pointer" style={gCard}>
                              <Icon name={q.icon} size={20} style={{ color: "var(--g-accent)" }} />
                              <span className="flex flex-col gap-0.5 min-w-0">
                                <span className="text-[14px] font-semibold">{isAr ? q.ar : q.en}</span>
                                <span dir="auto" className="text-[12px] truncate" style={{ color: "var(--g-text-faint)" }}>{quickMeta[q.id]}</span>
                              </span>
                            </button>
                          ))}
                        </div>
                      )}

                      {ws.overviewHtml && <div dir="auto" className="bidi-auto stitch-prose p-6" style={gCard} dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(ws.overviewHtml) }} />}
                      <SignOffPanel ws={ws} section="overview" isAr={isAr} />
                    </div>
                  ) : item.id === "statement" ? (
                    <StatementBand
                      text={statementText}
                      isAr={isAr}
                      className="p-8 my-6"
                      style={{ ...gCard, background: "var(--g-surface-1)" }}
                      textClassName="bidi-auto text-[22px] @min-[768px]:text-[28px] font-semibold leading-[1.35] max-w-[30ch]"
                      textStyle={{ fontFamily: "var(--font-display)", color: "var(--g-text)" }}
                      noteStyle={{ color: "var(--g-text-muted)" }}
                    />
                  ) : isDivider(item) ? (
                    <FlowBody item={item} props={props} />
                  ) : (
                    <section id={item.id} className="py-14 flex flex-col gap-5 scroll-mt-24" style={{ boxShadow: "inset 0 1px 0 var(--g-hairline)" }}>
                      <div className="flex flex-col gap-2">
                        <span className="text-[12px] uppercase" style={{ ...MONO, color: "var(--g-accent)" }}>
                          {eyebrowOf(item.id, sectionIndex(item.id), isAr)}
                        </span>
                        <SectionHeading sectionId={item.id} value={label} className="bidi-auto" style={gSectionTitle} />
                        <SectionNote sectionId={item.id} className="max-w-[70ch]" style={gBody} />
                      </div>
                      <FlowBody item={item} props={props} />
                    </section>
                  )}
                </FlowShell>
                <InsertPoint afterId={item.id} isAr={isAr} after={label} />
              </Fragment>
            );
          })}
        </main>

        <aside className="hidden @min-[1024px]:flex w-[280px] shrink-0 flex-col gap-4 sticky top-24">
          <nav className="flex flex-col gap-1" aria-label={isAr ? "محتويات الدليل" : "Guide contents"}>
            <span className="px-3 pb-1 text-[12px]" style={{ color: "var(--g-text-faint)" }}>{isAr ? "محتويات الدليل" : "Guide contents"}</span>
            {sections.map((s, i) => {
              const active = activeId === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => scrollTo(s.id)}
                  className="flex items-center gap-2 px-3 py-2 text-start text-[13px] cursor-pointer"
                  style={{ borderRadius: "var(--g-radius-md)", background: active ? "var(--g-surface-1)" : "transparent", color: active ? "var(--g-text)" : "var(--g-text-muted)", fontWeight: active ? 600 : 500 }}
                >
                  <span style={{ ...MONO, fontSize: 12 }}>{num(i + 1)}</span>
                  <span className="truncate flex-1">· {isAr ? s.arLabel : s.label}</span>
                  {active && <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: "var(--g-accent)" }} />}
                </button>
              );
            })}
            <PageLinks props={props} className="px-3 py-2 text-[13px]" style={(active) => ({ borderRadius: "var(--g-radius-md)", color: active ? "var(--g-text)" : "var(--g-text-muted)", background: active ? "var(--g-surface-1)" : "transparent" })} />
          </nav>

          {canDownload && (
            <div className="p-4 flex flex-col gap-3" style={gCard}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[14px] font-semibold">{isAr ? "ملخص الحزمة" : "Package summary"}</span>
                <span className="text-[12px]" style={{ ...MONO, color: "var(--g-text-faint)" }}>{filesLabel(fileCount, isAr)}</span>
              </div>
              <p className="text-[13px] leading-[1.6]" style={{ color: "var(--g-text-muted)" }}>
                {isAr ? "الشعارات والخطوط المعتمدة وملفات الهوية في حزمة واحدة." : "The logos, approved typefaces and identity files in one package."}
              </p>
              <GButton icon="download" onClick={() => setDownloadOpen(true)} className="w-full">
                {isAr ? "تحميل الحقيبة الكاملة" : "Download the full kit"}
              </GButton>
            </div>
          )}
        </aside>
      </div>

      <style jsx global>{`
        .stitch-prose h2 { margin: 0 0 12px; font-family: var(--font-display); font-size: var(--g-section-size); font-weight: var(--g-hero-weight); }
        .stitch-prose p { margin: 0 0 14px; font-size: var(--g-body-size); line-height: var(--g-lead); color: var(--g-text-muted); }
        .stitch-prose blockquote { margin: 0 0 14px; padding: 14px 18px; border-inline-start: 2px solid var(--g-accent); background: var(--g-surface-1); }
      `}</style>
    </StitchRoot>
  );
}

EditorialTemplate.displayName = "EditorialTemplate";
