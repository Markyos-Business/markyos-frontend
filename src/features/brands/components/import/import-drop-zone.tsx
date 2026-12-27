"use client";

import { useRef } from "react";
import { Icon } from "@/components/ui";
import { useInterfaceLang } from "@/contexts/useInterfaceLang";

/** Where a guideline file is dropped or picked. */
export function ImportDropZone({ onFile }: { onFile: (file: File) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { isAr } = useInterfaceLang();
  const t = (en: string, ar: string) => (isAr ? ar : en);
  return (
    <div className="flex flex-col">
      <h2 className="sr-only">{t("Import an existing guideline", "استيراد دليل موجود")}</h2>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFile(file);
          e.target.value = "";
        }}
      />
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const file = e.dataTransfer.files?.[0];
          if (file) onFile(file);
        }}
        className="flex cursor-pointer flex-col items-center justify-center gap-space-3 rounded-card border border-dashed border-text-faint bg-canvas p-space-10 text-center"
      >
        <Icon name="upload" size={28} className="text-text" />
        <span className="text-h5 font-semibold">{t("Drop a PDF or .docx, or click to browse", "أفلت ملف PDF أو ‎.docx، أو انقر للاختيار")}</span>
        <span className="text-caption text-text-faint">{t("Read entirely in your browser — the file is never uploaded anywhere", "يُقرأ بالكامل في متصفحك، ولا يُرفع الملف إلى أي مكان")}</span>
      </div>
    </div>
  );
}
