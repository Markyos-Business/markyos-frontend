"use client";

import { useRef, useState } from "react";
import { useAppActions } from "@/contexts/AppContext";
import { useToast, Icon, Button, Modal, SegmentedControl } from "@/components/ui";
import { DepartmentView, Workspace } from "@/types";
import { extractText, parseDocumentSections } from "@/lib/docParse";
import { uid } from "@/lib/utils";
import { errorText } from "@/lib/api/errorText";

interface Row {
  heading: string;
  body: string;
  include: boolean;
}

type Step = "pick" | "parsing" | "review";

/**
 * Turns an uploaded department handbook into an instruction page.
 *
 * Unlike the Strategy importer this has no vocabulary to match against — a
 * department's headings *are* its structure, whatever they happen to be — so
 * it keeps them as written and only decides where one section ends and the
 * next begins.
 */
export function ImportInstructionsModal({
  ws,
  view,
  onClose,
}: {
  ws: Workspace;
  view: DepartmentView;
  onClose: () => void;
}) {
  const { setDeptInstructions, uiLang } = useAppActions();
  const { showToast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<Step>("pick");
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [mode, setMode] = useState<"replace" | "append">(view.instructionSections.length ? "append" : "replace");

  const isAr = uiLang(ws) === "ar";
  const selected = rows.filter((r) => r.include && (r.heading.trim() || r.body.trim()));

  async function handleFile(file: File) {
    setError(null);
    setFileName(file.name);
    setStep("parsing");
    try {
      const text = await extractText(file);
      const sections = parseDocumentSections(text);
      if (sections.length === 0) {
        setError(
          isAr
            ? "لم يُعثر على أقسام في هذا الملف — جرّب ملفًا بعناوين واضحة."
            : "No sections found in that file — try one with clear headings."
        );
        setStep("pick");
        return;
      }
      setRows(
        sections.map((s) => ({
          // A leading block with no heading of its own is the handbook's intro.
          heading: s.heading || (isAr ? "مقدمة" : "Introduction"),
          body: s.body,
          include: true,
        }))
      );
      setStep("review");
    } catch (e) {
      setError(errorText(e, isAr ? "ar" : "en", { en: "Couldn't read that file.", ar: "تعذّرت قراءة الملف." }));
      setStep("pick");
    }
  }

  function apply() {
    const built = selected.map((r) => ({
      id: uid(),
      heading: r.heading.trim(),
      body: r.body.trim(),
      sourceFileName: fileName,
    }));
    setDeptInstructions(
      ws.id,
      view.id,
      mode === "replace" ? built : [...view.instructionSections, ...built]
    );
    showToast(
      isAr
        ? `تمت إضافة ${built.length} قسمًا إلى ${view.name}.`
        : `Built ${built.length} section${built.length === 1 ? "" : "s"} for ${view.name}.`,
      "success"
    );
    onClose();
  }

  return (
    <Modal size="md" onClose={onClose} title={isAr ? "بناء صفحة التعليمات" : "Build the instruction page"} description={isAr ? `من ملف — لقسم ${view.name}` : `From a file — for ${view.name}`}>
      {step === "pick" && (
        <div className="flex flex-col gap-3">
          <p className="text-[13px]" style={{ color: "var(--text-secondary)" }}>
            {isAr
              ? "يقرأ ماركيوس عناوين المستند ويحوّل كل عنوان إلى قسم في صفحة تعليمات هذا القسم. العناوين تبقى كما كُتبت."
              : "Markyos reads the document's own headings and turns each one into a section of this department's instruction page. The headings stay exactly as written — nothing is renamed or summarised."}
          </p>
          {error && (
            <div
              className="rounded-lg px-3.5 py-2.5 text-[12.5px]"
              style={{ background: "var(--danger-soft)", color: "var(--danger)" }}
            >
              {error}
            </div>
          )}
          <input
            ref={inputRef}
            type="file"
            accept=".docx,.pdf,.md,.txt,text/plain,text/markdown,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) handleFile(file);
            }}
          />
          <button /* button-audit-ignore: a file drop zone that opens the file picker */
            type="button"
            onClick={() => inputRef.current?.click()}
            className="rounded-card border-2 border-dashed flex flex-col items-center justify-center gap-2 py-10 cursor-pointer border-hairline-strong"
            
          >
            <Icon name="file-alt" size={22} style={{ color: "var(--text-faint)" }} />
            <span className="text-[13px] font-semibold">
              {isAr ? "اختر ملفًا" : "Choose a .docx, .pdf, .md or .txt file"}
            </span>
          </button>
        </div>
      )}

      {step === "parsing" && (
        <div className="flex flex-col items-center justify-center gap-3 py-12">
          <Icon name="circle-notch" size={22} className="animate-spin" style={{ color: "var(--accent-text)" }} />
          <span className="text-[13px]" style={{ color: "var(--text-muted)" }}>
            {isAr ? `جارٍ قراءة ${fileName}…` : `Reading ${fileName}…`}
          </span>
        </div>
      )}

      {step === "review" && (
        <>
          {view.instructionSections.length > 0 && (
            // Add to or replace: a "choose one", so the kit's pill (MARKYOS_UI §2.5).
            <div className="shrink-0">
              <SegmentedControl
                label={isAr ? "طريقة الإضافة" : "How to add them"}
                value={mode}
                onChange={setMode}
                options={[
                  { value: "append", label: isAr ? `أضف إلى ${view.instructionSections.length} قسمًا` : `Add to the existing ${view.instructionSections.length}` },
                  { value: "replace", label: isAr ? "استبدل الكل" : "Replace all" },
                ]}
              />
            </div>
          )}

          <div className="flex flex-col gap-field-stack-compact overflow-y-auto pe-1 -me-1">
            {rows.map((r, i) => (
              <div key={i} className="mk-surface rounded-card p-3.5 flex items-start gap-ctl-row" style={{ background: "var(--surface-2)" }}>
                <input
                  type="checkbox"
                  checked={r.include}
                  className="mt-1.5"
                  onChange={(e) =>
                    setRows((prev) => prev.map((x, xi) => (xi === i ? { ...x, include: e.target.checked } : x)))
                  }
                />
                <div className="flex-1 min-w-0 flex flex-col gap-field-stack-compact">
                  <input
                    dir="auto"
                    value={r.heading}
                    onChange={(e) =>
                      setRows((prev) => prev.map((x, xi) => (xi === i ? { ...x, heading: e.target.value } : x)))
                    }
                    className="mk-field mk-field-sm font-semibold bidi-auto"
                  />
                  <textarea
                    dir="auto"
                    value={r.body}
                    rows={Math.min(6, Math.max(2, Math.ceil(r.body.length / 70)))}
                    onChange={(e) =>
                      setRows((prev) => prev.map((x, xi) => (xi === i ? { ...x, body: e.target.value } : x)))
                    }
                    className="mk-field mk-field-sm resize-none leading-[1.6] bidi-auto"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between gap-ctl-row shrink-0 pt-1">
            <span className="text-[11.5px]" style={{ color: "var(--text-faint)" }}>
              {isAr
                ? `${rows.length} قسمًا في ${fileName}`
                : `${rows.length} section${rows.length === 1 ? "" : "s"} found in ${fileName}`}
            </span>
            <div className="flex items-center gap-ctl-row">
              <Button variant="secondary" size="md" onClick={onClose}>
                {isAr ? "إلغاء" : "Cancel"}
              </Button>
              <Button variant="primary" size="md" onClick={apply} disabled={selected.length === 0}>
                {isAr ? `أضف ${selected.length}` : `Add ${selected.length} section${selected.length === 1 ? "" : "s"}`}
              </Button>
            </div>
          </div>
        </>
      )}
    </Modal>
  );
}
