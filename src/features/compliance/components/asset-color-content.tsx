"use client";

import { colorRoleName, colorUsage } from "@/lib/data/colorRoles";
import { useRef, useState } from "react";
import { useAppActions } from "@/contexts/AppContext";
import { useToast, Badge, Icon, EmptyHint, EmptyState, Button, Section } from "@/components/ui";
import { DominantColor, colorDistance, extractDominantColors } from "../utils/color-extract";
import { formatRelative } from "@/lib/utils";
import { ColorSwatch, Workspace } from "@/types";

const MATCH_THRESHOLD = 45;

export function AssetColorContent({ ws }: { ws: Workspace }) {
  const { addComplianceCheck, uiLang } = useAppActions();
  const { showToast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<DominantColor[] | null>(null);

  const isAr = uiLang(ws) === "ar";
  const t = (en: string, ar: string) => (isAr ? ar : en);

  function nearestSwatch(hex: string) {
    let best: ColorSwatch | null = null;
    let bestDist = Infinity;
    for (const c of ws.colors) {
      const d = colorDistance(hex, c.hex);
      if (d !== null && d < bestDist) {
        bestDist = d;
        best = c;
      }
    }
    return { swatch: best, distance: bestDist };
  }

  async function handleFile(file: File) {
    if (ws.colors.length === 0) return;
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setFileName(file.name);
    setResult(null);
    setAnalyzing(true);
    try {
      const colors = await extractDominantColors(url);
      setResult(colors);
      const matchedIds = new Set<string>();
      const flagged: string[] = [];
      for (const c of colors) {
        const { swatch, distance } = nearestSwatch(c.hex);
        if (swatch && distance <= MATCH_THRESHOLD) matchedIds.add(swatch.id);
        else flagged.push(c.hex);
      }
      addComplianceCheck(ws.id, { fileName: file.name, matchedSwatchIds: [...matchedIds], flaggedColors: flagged });
    } catch {
      showToast(t("Couldn't read that image — try a PNG or JPG.", "تعذّرت قراءة الصورة، جرّب PNG أو JPG."), "danger");
    } finally {
      setAnalyzing(false);
    }
  }

  const COLUMN = "flex min-h-0 flex-1 flex-col gap-space-8 overflow-auto mk-column-wide mk-large-cards pb-24 pt-space-8";

  if (ws.colors.length === 0) return (
    <div className={COLUMN}>
      <div className="rounded-card border border-hairline bg-surface-0 p-space-10">
        <EmptyState icon="palette" title={t("Add your brand colours first", "أضف ألوان العلامة أولًا")}
          description={t("A design's colours are checked against the approved palette, so the palette comes first.", "لا يمكن فحص ألوان التصاميم قبل تعريف لوحة الألوان المعتمدة في الهوية البصرية.")}
          action={<Button variant="primary" href={`/w/${ws.slug}/visual-identity?tab=color`}>{t("Add colours", "إضافة الألوان")}</Button>} />
      </div>
    </div>
  );

  const rows = (result ?? []).map((c) => {
    const { swatch, distance } = nearestSwatch(c.hex);
    return { ...c, swatch, matched: Boolean(swatch) && distance <= MATCH_THRESHOLD };
  });
  const off = rows.filter((r) => !r.matched).length;
  // How much of the picture is on palette, by the area each colour covers.
  const total = rows.reduce((sum, r) => sum + r.weight, 0) || 1;
  const share = Math.round((rows.filter((r) => r.matched).reduce((sum, r) => sum + r.weight, 0) / total) * 100);

  return (
    <div className={COLUMN}>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        aria-label={t("Choose an asset image", "اختر صورة للأصل")}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
          e.target.value = "";
        }}
      />

      <div className={`grid grid-cols-1 items-start gap-space-8 ${result || analyzing ? "lg:grid-cols-12" : ""}`}>
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files?.[0];
            if (file) void handleFile(file);
          }}
          className="flex flex-col items-center gap-space-6 rounded-card border border-dashed border-line-strong bg-surface-0 p-space-10 text-center lg:col-span-5"
        >
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt="" className="max-h-40 max-w-full rounded-lg object-contain" />
          ) : (
            <span className="grid size-12 place-items-center rounded-full bg-surface-2 text-text">
              <Icon name="upload-file" size={18} />
            </span>
          )}
          <div className="flex flex-col gap-space-1">
            <h2 className="text-h4 font-semibold text-text">{t("Upload a design to check its colours", "ارفع تصميمًا لفحص ألوانه")}</h2>
            <p className="text-pretty text-caption text-text-muted">
              {isAr
                ? <>PNG أو JPG أو SVG. نستخرج الألوان السائدة على جهازك ونقارنها بلوحة <bdi>{ws.name}</bdi>.</>
                : <>PNG, JPG or SVG. The main colours are read on your device and compared with <bdi>{ws.name}</bdi>&apos;s palette.</>}
            </p>
          </div>
          <Button variant="primary" loading={analyzing} loadingText={t("Reading colours…", "جارٍ قراءة الألوان…")} onClick={() => inputRef.current?.click()}>
            {previewUrl ? t("Check another file", "فحص ملف آخر") : t("Choose a file", "اختيار ملف للفحص")}
          </Button>
        </div>

        {(result || analyzing) && (
          <section aria-label={t("Colour check", "نتيجة مقارنة الألوان")} aria-busy={analyzing} className="flex flex-col gap-space-6 rounded-card border border-hairline bg-surface-0 p-space-8 lg:col-span-7" data-colour-result>
            <div className="flex flex-wrap items-center justify-between gap-space-4 border-b border-hairline pb-space-4">
              <div className="flex min-w-0 flex-col">
                <h2 className="truncate text-h4 font-semibold text-text"><bdi>{fileName}</bdi></h2>
                <span className="text-caption tabular-nums text-text-muted">
                  {analyzing ? t("Reading colours…", "جارٍ قراءة الألوان…") : isAr
                    ? `نسبة التوافق اللوني ${share}% · ${rows.length - off} مطابقة · ${off} خارج اللوحة`
                    : `${share}% on palette · ${rows.length - off} matched · ${off} off palette`}
                </span>
              </div>
              {!analyzing && <Badge tone={off === 0 ? "success" : share >= 50 ? "warning" : "danger"}>{off === 0 ? t("On palette", "مطابق للوحة") : share >= 50 ? t("Needs a small change", "يحتاج تعديلًا بسيطًا") : t("Off palette", "خارج اللوحة")}</Badge>}
            </div>
            {!analyzing && (
              <ul className="flex flex-col gap-space-4">
                {rows.map((r) => (
                  <li key={r.hex} className={`flex flex-wrap items-center gap-space-4 rounded-control border p-space-4 ${r.matched ? "border-hairline" : "border-warning bg-warning-soft"}`}>
                    <span className="size-8 shrink-0 rounded-control border border-hairline" style={{ background: r.hex }} />
                    <span className="flex w-32 shrink-0 flex-col">
                      <bdi dir="ltr" className="self-start font-mono text-caption text-text">{r.hex.toUpperCase()}</bdi>
                      <span className="text-caption tabular-nums text-text-muted">{t(`${Math.round((r.weight / total) * 100)}% of the design`, `${Math.round((r.weight / total) * 100)}% من التصميم`)}</span>
                    </span>
                    <span className="min-w-32 flex-1 text-caption text-text">
                      {r.matched ? (
                        <>
                          <bdi>{r.swatch!.name}</bdi>
                          {/* What the matched colour is for, when the brand wrote it (13 Dec 2026). */}
                          {[colorRoleName(r.swatch!.role, isAr), colorUsage(r.swatch!, isAr)].filter(Boolean).map((part) => ` · ${part}`).join("")}
                        </>
                      ) : (
                        <>{t("Closest approved: ", "أقرب بديل معتمد: ")}<bdi>{r.swatch?.name}</bdi> <bdi dir="ltr" className="font-mono">{r.swatch?.hex.toUpperCase()}</bdi></>
                      )}
                    </span>
                    <Badge tone={r.matched ? "success" : "warning"}>{r.matched ? t("Matches", "مطابق") : t("Off palette", "خارج اللوحة")}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>

      <Section title={t("Past checks", "سجل الفحوصات المحفوظة")}>
        {ws.complianceChecks.length === 0 ? (
          <EmptyHint>{t("No checks run yet.", "لم يُجرَ أي فحص بعد.")}</EmptyHint>
        ) : (
          <ul className="flex flex-col divide-y divide-hairline">
            {ws.complianceChecks.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center gap-space-4 py-space-4 text-body first:pt-0 last:pb-0">
                <span className="min-w-40 flex-1 truncate text-text"><bdi>{c.fileName}</bdi></span>
                {/* The colours that were flagged, not just how many, so nobody
                    has to upload the file again to find out which one drifted. */}
                {c.flaggedColors.length > 0 && (
                  <span className="flex shrink-0 items-center gap-space-2">
                    {c.flaggedColors.slice(0, 6).map((hex) => (
                      <span key={hex} title={`${t("Off palette", "خارج اللوحة")}: ${hex.toUpperCase()}`} className="size-4 rounded-sm border border-hairline" style={{ background: hex }} />
                    ))}
                  </span>
                )}
                <Badge tone={c.flaggedColors.length === 0 ? "success" : "warning"}>
                  {c.flaggedColors.length === 0 ? t("On palette", "مطابق للوحة") : t(`${c.flaggedColors.length} off palette`, `${c.flaggedColors.length} خارج اللوحة`)}
                </Badge>
                <span className="shrink-0 text-caption text-text-muted">{formatRelative(c.createdAt, undefined, isAr ? "ar" : "en")}</span>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
