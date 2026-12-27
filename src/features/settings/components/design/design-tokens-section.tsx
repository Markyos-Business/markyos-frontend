"use client";

import { useRef, useState } from "react";
import { useAppActions } from "@/contexts/AppContext";
import { Button, CopyButton, Section, useToast } from "@/components/ui";
import { formatRelative } from "@/lib/utils";
import { triggerBlobDownload } from "@/lib/rasterize";
import type { Workspace } from "@/types";
import { diffTokens, parseDesignTokens, serializeTokens } from "../../utils/design-tokens";

/** The palette and type as W3C design tokens: out to Figma and back. */
export function DesignTokensSection({ ws, isAr, canGovern }: { ws: Workspace; isAr: boolean; canGovern: boolean }) {
  const t = (en: string, ar: string) => (isAr ? ar : en);
  const { addColor, updateColor, setTypography, toggleFigmaSync } = useAppActions();
  // "Last exchanged" lives in the owner-only developer settings, so only an
  // owner's export or import records it; the server keeps it for anyone else.
  const markSynced = () => { if (canGovern) toggleFigmaSync(ws.id, true); };
  const { showToast } = useToast();
  const [syncing, setSyncing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function downloadTokens() {
    triggerBlobDownload(new Blob([serializeTokens(ws)], { type: "application/json" }), `${ws.slug}-tokens.json`);
    markSynced();
    showToast(t("Tokens exported.", "صُدّرت الرموز."), "success");
  }

  async function importTokens(file: File) {
    setSyncing(true);
    try {
      const parsed = parseDesignTokens(await file.text());
      if (!parsed.ok) {
        showToast(parsed.error, "danger");
        return;
      }
      const diff = diffTokens(ws.colors, parsed.tokens.colors);
      for (const c of diff.added) addColor(ws.id, c);
      for (const c of diff.changed) updateColor(ws.id, c.swatch.id, { name: c.swatch.name, hex: c.hex });
      if (parsed.tokens.typography.latinFamily || parsed.tokens.typography.arabicFamily) {
        setTypography(ws.id, parsed.tokens.typography);
      }
      markSynced();

      // Says what actually changed, including when the answer is "nothing" —
      // a silent success on an import is indistinguishable from a failure.
      const parts: string[] = [];
      if (diff.added.length) parts.push(isAr ? `أُضيف ${diff.added.length}` : `${diff.added.length} added`);
      if (diff.changed.length) parts.push(isAr ? `حُدّث ${diff.changed.length}` : `${diff.changed.length} updated`);
      if (diff.unchanged) parts.push(isAr ? `${diff.unchanged} مطابق مسبقًا` : `${diff.unchanged} already matched`);
      showToast(
        parts.length ? (isAr ? `استُوردت الرموز: ${parts.join("، ")}.` : `Tokens imported — ${parts.join(", ")}.`) : t("Tokens read, but nothing differed.", "قُرئت الرموز، ولا يوجد اختلاف."),
        "success"
      );
    } catch {
      showToast(t("Couldn't read that file.", "تعذّرت قراءة الملف."), "danger");
    } finally {
      setSyncing(false);
    }
  }

  return (
    <Section
      title={t("Design tokens", "رموز التصميم (Design Tokens)")}
      hint={t(
        "Copy or download the palette and type in the W3C format Figma reads, or import a changed file. An import adds and updates colours; it never deletes one.",
        "انسخ رموز الألوان والخطوط أو نزّلها بصيغة W3C القياسية التي يقرأها Figma، أو استورد ملفًا معدّلًا. الاستيراد يضيف الألوان ويحدّثها ولا يحذف شيئًا.",
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void importTokens(file);
          e.target.value = "";
        }}
      />
      <div className="mt-auto flex flex-col gap-space-4">
        <p className="text-caption text-text-muted">
          {isAr ? `${ws.colors.length} ألوان ورمزا خط` : `${ws.colors.length} colours and 2 type tokens`}
          {ws.developer.figmaSyncedAt ? ` · ${t("last exchanged", "آخر تبادل")} ${formatRelative(ws.developer.figmaSyncedAt, undefined, isAr ? "ar" : "en")}` : ""}
        </p>
        <div className="flex flex-wrap items-center gap-space-4">
          <CopyButton
            size="md"
            variant="secondary"
            text={serializeTokens(ws)}
            label={t("Copy JSON", "نسخ JSON")}
            copiedLabel={t("Copied", "تم النسخ")}
            copiedMessage={t("Design tokens copied.", "تم نسخ رموز التصميم.")}
            onCopied={markSynced}
            failedMessage={t("Couldn't copy. Select it and copy it by hand.", "تعذّر النسخ. حدّده وانسخه يدويًا.")}
          />
          <Button variant="secondary" onClick={downloadTokens}>
            {t("Download JSON", "تنزيل JSON")}
          </Button>
          <Button variant="secondary" onClick={() => inputRef.current?.click()} disabled={syncing}>
            {syncing ? t("Reading…", "جارٍ القراءة…") : t("Import tokens", "استيراد رموز")}
          </Button>
        </div>
      </div>
    </Section>
  );
}
