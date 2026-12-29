"use client";

import { colorRoleName, colorUsage } from "@/lib/data/colorRoles";
import { useState } from "react";
import { useAppActions } from "@/contexts/AppContext";
import { useToast, Badge, Icon, Button, IconButton } from "@/components/ui";
import { ColorEditorModal } from "./color-editor-modal";
import { ExtractFromLogoModal } from "./extract-from-logo-modal";
import { ContrastReport } from "@/features/guideline-site";
import { ColorSwatch, SlotKind, Workspace } from "@/types";
import { textLevel } from "../../utils/text-level";
import { contrastRatio, hexToRgb, rgbToCmyk } from "@/lib/utils";
import { useColorNameTranslations } from "../../hooks/use-color-name-translations";
import { nameLang, needsNameTranslation } from "@/lib/data/colorNames";

type EditorState = { mode: "add" } | { mode: "edit"; color: ColorSwatch };

/** How a colour reads as text on white and on black, each on its own: one of the two always passes. */
function TextLevels({ hex, isAr }: { hex: string; isAr: boolean }) {
  return (
    <div className="flex flex-wrap gap-space-2 pt-space-2">
      {([["#FFFFFF", isAr ? "على الأبيض" : "On white"], ["#000000", isAr ? "على الأسود" : "On black"]] as const).map(([ground, label]) => {
        const level = textLevel(hex, ground);
        if (!level) return null;
        return (
          <Badge key={ground} shape="tag" tone={level === "AAA" || level === "AA" ? "success" : "warning"}
            title={isAr ? "تباين هذا اللون حين يُكتب به نص على هذه الخلفية" : "This colour's contrast when text is written in it on that ground"}>
            {label} {level === "fail" ? (isAr ? "ضعيف" : "Low") : level === "AA18" ? "AA 18+" : level}
          </Badge>
        );
      })}
    </div>
  );
}

type ColourValueProps = { label: string; value: string; shown: string; name: string; isAr: boolean; onCopy: (label: string, value: string) => void };

/** One of a colour's codes; a click copies it. */
function ColourValue({ label, value, shown, name, isAr, onCopy }: ColourValueProps) {
  return (
    <button /* button-audit-ignore: the colour value itself, clicked to copy */
      type="button"
      dir="ltr"
      onClick={() => onCopy(label, value)}
      title={isAr ? `نسخ قيمة ${label} للون \u2068${name}\u2069` : `Copy the ${label} value for ${name}`}
      className={`mk-tap cursor-pointer self-start font-mono text-caption tabular-nums ${label === "HEX" ? "text-text-faint" : "text-text-muted"}`}
    >
      {shown}
    </button>
  );
}

export function ColorContent({ ws }: { ws: Workspace }) {
  const { addColor, updateColor, removeColor, setPrimaryColor, uiLang } = useAppActions();
  useColorNameTranslations(ws);
  const { showToast } = useToast();
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [showReport, setShowReport] = useState(false);
  const [extracting, setExtracting] = useState(false);

  const isAr = uiLang(ws) === "ar";
  /** Something to read a palette out of — a logo slot, or any uploaded image. */
  const hasArtwork =
    (Object.keys(ws.logo) as SlotKind[]).some((k) => ws.logo[k].phase === "attached" && ws.logo[k].url) ||
    ws.assets.some((a) => ["photo", "mockup", "export", "graphic", "illustration", "pattern"].includes(a.type));

  const canvasSwatch = ws.colors.find((c) => c.id === "canvas") ?? { hex: "#090909" };
  const accentSwatch = ws.colors.find((c) => c.isPrimary) ?? ws.colors[0];
  const ratio = accentSwatch ? contrastRatio(accentSwatch.hex, canvasSwatch.hex) : null;
  const passesLarge = ratio !== null && ratio >= 3;
  const passesSmall = ratio !== null && ratio >= 4.5;

  async function copyValue(label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      showToast(isAr ? `تم نسخ \u2068${label}\u2069: ${value}` : `${label} copied: ${value}`, "success");
    } catch {
      showToast(isAr ? "تعذّر النسخ. انسخه يدويًا." : "Couldn't copy. Copy it manually.", "danger");
    }
  }

  return (
    <div className="flex-1 min-h-0 mk-column-wide pb-24 pt-space-8 flex flex-col gap-space-8 overflow-auto">
      <h2 className="sr-only">{isAr ? "الألوان" : "Colour"}</h2>
      {/* What a click does, and the two ways a colour gets here (Stitch c12). */}
      <div className="flex flex-wrap items-center justify-between gap-space-6">
        <p className="text-body text-text-muted">
          {isAr ? "انقر على أي رمز لوني لنسخه، أو التقط الألوان مباشرة من الشعار." : "Click any colour code to copy it, or pick colours straight from the logo."}
        </p>
        <div className="flex items-center gap-space-3">
          <Button
            variant="secondary"
            onClick={() => setExtracting(true)}
            title={hasArtwork ? (isAr ? "اقرأ الألوان الموجودة فعليًا في الشعار" : "Read the colours actually present in your logo") : undefined}
            // Says why on hover and focus, not only in a title nobody sees on a disabled button.
            disabledReason={hasArtwork ? undefined : isAr ? "ارفع شعارًا أولًا" : "Upload a logo first"}
          >
            {isAr ? "التقاط من الشعار" : "Pick from logo"}
          </Button>
          <Button variant="primary" onClick={() => setEditor({ mode: "add" })}>
            {isAr ? "إضافة لون" : "Add colour"}
          </Button>
        </div>
      </div>

      <div className="grid shrink-0 grid-cols-1 gap-space-6 sm:grid-cols-2 lg:grid-cols-4">
        {ws.colors.map((c) => {
          const rgb = hexToRgb(c.hex);
          const cmyk = rgb ? rgbToCmyk(rgb) : null;
          const other = nameLang(c.name) === "ar" ? "en" : "ar";
          const missing = !!c.name.trim() && needsNameTranslation(c);
          const usage = [colorRoleName(c.role, isAr), colorUsage(c, isAr)].filter(Boolean).join(" · ");
          return (
            <article key={c.id} className="flex flex-col overflow-hidden rounded-card border border-hairline bg-card">
              <div className="h-24 shrink-0 border-b border-hairline" style={{ background: c.hex }} />
              <div className="flex flex-1 flex-col gap-space-1 p-space-6">
                <div className="flex items-start justify-between gap-space-3">
                  <span dir="auto" className="bidi-auto min-w-0 text-h5 font-semibold text-text">
                    {c.name}
                    {c.isPrimary && <span>{isAr ? " (الأساسي)" : " (Primary)"}</span>}
                  </span>
                </div>
                <ColourValue label="HEX" value={c.hex.toUpperCase()} shown={c.hex.toUpperCase()} name={c.name} isAr={isAr} onCopy={copyValue} />
                {rgb && <ColourValue label="RGB" value={`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`} shown={`${rgb.r} · ${rgb.g} · ${rgb.b}`} name={c.name} isAr={isAr} onCopy={copyValue} />}
                {cmyk && <ColourValue label="CMYK" value={`cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`} shown={`${cmyk.c} ${cmyk.m} ${cmyk.y} ${cmyk.k}`} name={c.name} isAr={isAr} onCopy={copyValue} />}
                <TextLevels hex={c.hex} isAr={isAr} />
                <div className="mt-auto flex items-end justify-between gap-space-3 pt-space-2">
                  <div className="flex min-w-0 flex-col">
                    {/* The name in the other language, or that there isn't one yet: the
                        guide in that language otherwise shows this name unannounced. */}
                    {c.name.trim() && (
                      <span dir={missing ? undefined : other === "ar" ? "rtl" : "ltr"} className={`truncate text-caption ${missing ? "text-warning" : "text-text-muted"}`}>
                        {missing
                          ? other === "ar"
                            ? isAr ? "لا اسم عربي بعد" : "No Arabic name yet"
                            : isAr ? "لا اسم إنجليزي بعد" : "No English name yet"
                          : c.nameTranslation!.text}
                      </span>
                    )}
                    {usage && <span dir="auto" className="text-caption text-text-muted" data-color-usage>{usage}</span>}
                  </div>
                  <IconButton
                    icon="pen"
                    iconSize={16}
                    size="xs"
                    onClick={() => setEditor({ mode: "edit", color: c })}
                    label={isAr ? `تعديل \u2068${c.name}\u2069` : `Edit ${c.name}`}
                    title={isAr ? `تعديل \u2068${c.name}\u2069، أو جعله أساسيًا، أو حذفه` : `Edit, set primary, or delete ${c.name}`}
                  />
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Contrast sits right under the palette because that is where the fix
          is: a failing ratio is a swatch to change. Under it, not above it, so
          the colours themselves are the first thing on the page. */}
      {ws.colors.length > 0 && (
        <div className="shrink-0 rounded-card border border-hairline bg-card p-space-8">
          <ContrastReport ws={ws} isAr={isAr} />
        </div>
      )}

      {ratio !== null && (
        <div className="flex flex-col gap-2.5">
          <button /* button-audit-ignore: a full-width summary row that opens the contrast matrix */
            type="button"
            onClick={() => setShowReport((v) => !v)}
            className="flex items-center gap-3 px-4 py-3.5 rounded-card cursor-pointer text-start bg-surface-1"
            
          >
            <Icon name="adjust" size={16} style={{ color: "var(--accent-text)" }} />
            <span className="text-[13px]" style={{ color: "var(--text-secondary)" }}>
              {accentSwatch?.name} on Canvas — contrast ratio {ratio.toFixed(2)}:1,{" "}
              {passesSmall
                ? "passes WCAG AA for all text."
                : passesLarge
                ? "passes WCAG AA for large text (≥18px) only."
                : "fails WCAG AA."}
            </span>
            <span className="ms-auto text-[13px] font-semibold" style={{ color: "var(--accent-text)" }}>
              {showReport ? "Hide" : "Full"} WCAG 2.2 matrix
            </span>
          </button>
          {showReport && ws.colors.length > 1 && (
            <div className="rounded-card p-4 overflow-x-auto bg-surface-1" >
              <table className="border-separate" style={{ borderSpacing: 4 }}>
                <thead>
                  <tr>
                    <th className="w-[92px]" />
                    {ws.colors.map((col) => (
                      <th key={col.id} className="p-0">
                        <div
                          className="w-[64px] h-[22px] rounded-md mx-auto"
                          style={{ background: col.hex, boxShadow: "inset 0 0 0 1px var(--chip-edge)" }}
                          title={col.name}
                        />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ws.colors.map((row) => (
                    <tr key={row.id}>
                      <td
                        className="text-caption pe-2 text-end whitespace-nowrap"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {row.name}
                      </td>
                      {ws.colors.map((col) => {
                        if (row.id === col.id) {
                          return (
                            <td key={col.id} className="text-center">
                              <div
                                className="w-[64px] h-[34px] rounded-md grid place-items-center text-caption"
                                style={{ background: "var(--surface-2)", color: "var(--text-faint)" }}
                              >
                                —
                              </div>
                            </td>
                          );
                        }
                        const r = contrastRatio(row.hex, col.hex);
                        const level = r === null ? null : r >= 7 ? "AAA" : r >= 4.5 ? "AA" : r >= 3 ? "AA18" : "Fail";
                        const tone =
                          level === "AAA" || level === "AA"
                            ? { background: "var(--success-soft)", color: "var(--success)" }
                            : level === "AA18"
                            ? { background: "rgba(244,190,94,.12)", color: "var(--warning)" }
                            : { background: "var(--danger-soft)", color: "var(--danger)" };
                        return (
                          <td key={col.id} className="text-center">
                            <div
                              className="w-[64px] h-[34px] rounded-md flex flex-col items-center justify-center leading-none"
                              style={tone}
                              title={r !== null ? `${r.toFixed(2)}:1` : undefined}
                            >
                              <span className="text-caption font-semibold">{level}</span>
                              <span className="text-caption mt-0.5" style={{ fontFamily: "ui-monospace, Menlo, monospace" }}>
                                {r !== null ? r.toFixed(1) : "—"}
                              </span>
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex items-center gap-4 mt-3 text-caption" style={{ color: "var(--text-faint)" }}>
                <span>{isAr ? "AAA / AA — صالح لكل النصوص" : "AAA / AA — passes for all text"}</span>
                <span>{isAr ? "AA18 — للنص الكبير فقط (18 بكسل فأكثر)" : "AA18 — large text (≥18px) only"}</span>
                <span>{isAr ? "راسب — أقل من 3:1" : "Fail — below 3:1"}</span>
              </div>
            </div>
          )}
        </div>
      )}
      {extracting && <ExtractFromLogoModal ws={ws} onClose={() => setExtracting(false)} />}

      {editor && (
        <ColorEditorModal
          mode={editor.mode}
          isAr={isAr}
          initialName={editor.mode === "edit" ? editor.color.name : ""}
          initialTranslation={
            editor.mode === "edit" && editor.color.nameTranslation?.source === editor.color.name ? editor.color.nameTranslation.text : ""
          }
          initialHex={editor.mode === "edit" ? editor.color.hex : "#"}
          initialRole={editor.mode === "edit" ? (editor.color.role ?? "") : ""}
          initialUsage={editor.mode === "edit" ? (editor.color.usage ?? "") : ""}
          initialUsageAr={editor.mode === "edit" ? (editor.color.usageAr ?? "") : ""}
          isPrimary={editor.mode === "edit" && !!editor.color.isPrimary}
          /*
           * Every swatch is deletable. It used to be gated on `locked`, which
           * every seeded colour carries — so the Delete button never appeared
           * on a brand's own palette and nothing on screen said why. Nothing
           * here can actually break: the site falls back to a neutral theme
           * for anything it can no longer find. So the rule is now to state
           * the consequence and let the studio decide.
           */
          consequence={
            editor.mode === "edit"
              ? editor.color.isPrimary
                ? ws.colors.length > 1
                  ? isAr
                    ? "حذف اللون الأساسي ينقل دوره إلى اللون التالي في اللوحة."
                    : "Deleting the primary hands that role to the next swatch in the palette."
                  : isAr
                    ? "هذا آخر لون. حذفه يعيد موقع الدليل إلى السمة المحايدة الاحتياطية."
                    : "This is the last colour. Deleting it drops the guideline site back to the neutral fallback theme."
                : editor.color.id === "canvas"
                  ? isAr
                    ? "يأخذ موقع الدليل خلفيته من هذا اللون. بدونه يعود الموقع إلى خلفية محايدة."
                    : "The guideline site reads its background from this swatch. Without it, the site falls back to a neutral ground."
                  : undefined
              : undefined
          }
          onSetPrimary={
            editor.mode === "edit"
              ? () => {
                  setPrimaryColor(ws.id, editor.color.id);
                  showToast(isAr ? `أصبح ${editor.color.name} اللون الأساسي.` : `${editor.color.name} is now the primary colour.`, "success");
                  setEditor(null);
                }
              : undefined
          }
          onCancel={() => setEditor(null)}
          onSave={({ translation, ...data }) => {
            // A typed translation is kept as current for this name, so the
            // translator leaves it alone; empty leaves it to the translator.
            const nameTranslation = translation
              ? { lang: nameLang(data.name) === "ar" ? ("en" as const) : ("ar" as const), text: translation, source: data.name }
              : undefined;
            if (editor.mode === "add") {
              addColor(ws.id, { ...data, ...(nameTranslation ? { nameTranslation } : {}) });
              showToast(isAr ? "تمت إضافة اللون." : "Colour added.", "success");
            } else {
              updateColor(ws.id, editor.color.id, nameTranslation ? { ...data, nameTranslation } : data);
              showToast(isAr ? "تم تحديث اللون." : "Colour updated.", "success");
            }
            setEditor(null);
          }}
          onDelete={
            editor.mode === "edit"
              ? () => {
                  const wasPrimary = !!editor.color.isPrimary;
                  const successor = ws.colors.find((c) => c.id !== editor.color.id);
                  removeColor(ws.id, editor.color.id);
                  showToast(
                    wasPrimary && successor
                      ? isAr
                        ? `تم حذف ${editor.color.name}، وأصبح ${successor.name} اللون الأساسي.`
                        : `${editor.color.name} removed. ${successor.name} is now the primary colour.`
                      : isAr
                        ? `تم حذف ${editor.color.name}.`
                        : `${editor.color.name} removed.`
                  );
                  setEditor(null);
                }
              : undefined
          }
        />
      )}
    </div>
  );
}
