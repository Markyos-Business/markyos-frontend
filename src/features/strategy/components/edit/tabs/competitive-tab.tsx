"use client";

import { useRef, useState } from "react";
import { useAppActions } from "@/contexts/AppContext";
import { useToast, useDialog, ActionsDropdown, AutoTextarea, Section, EmptyHint, Modal, Button } from "@/components/ui";
import { CompetitorColumn, Lang, Workspace } from "@/types";
import { uid } from "@/lib/utils";

/**
 * Competitive analysis as an actual comparison table.
 *
 * It used to be a list of name + one free-text note, which is a competitor
 * *log*, not an analysis — you can't compare two brands on price or Arabic
 * support by reading two paragraphs. The columns are the studio's to define,
 * because what a category turns on differs by category.
 */
export function CompetitiveTab({ ws, lang }: { ws: Workspace; lang: Lang }) {
  const { addCompetitor, removeCompetitor, updateCompetitor, setCompetitorColumns } = useAppActions();
  const { showToast } = useToast();
  const { prompt, confirm } = useDialog();
  const [pasteOpen, setPasteOpen] = useState(false);

  // `isAr` here means "the Arabic copy is open", not "the interface is Arabic":
  // the two are independent, and this table writes whichever copy is open.
  const isAr = lang === "ar";
  const columns = ws.strategy.competitorColumns;
  const rows = ws.strategy.competitors;

  const cellValue = (competitorId: string, colId: string) => {
    const c = rows.find((r) => r.id === competitorId);
    if (!c) return "";
    if (colId === "notes") return (isAr ? c.notesAr : c.notes) ?? "";
    return (isAr ? c.cellsAr?.[colId] : c.cells?.[colId]) ?? "";
  };

  const writeCell = (competitorId: string, colId: string, value: string) => {
    // "notes" is backed by its own long-standing field; everything else lives
    // in the open `cells` map keyed by column id. Each has an Arabic twin, so
    // editing the Arabic copy never overwrites the English one.
    if (colId === "notes") {
      updateCompetitor(ws.id, competitorId, isAr ? { notesAr: value } : { notes: value });
      return;
    }
    updateCompetitor(ws.id, competitorId, isAr ? { cellsAr: { [colId]: value } } : { cells: { [colId]: value } });
  };

  /** A column's heading in the copy being edited, falling back to the other. */
  const columnLabel = (col: CompetitorColumn) => (isAr ? col.labelAr || col.label : col.label);

  async function addColumn() {
    const label = await prompt({
      title: isAr ? "عمود جديد" : "New column",
      label: isAr ? "اسم العمود" : "Column name",
      placeholder: isAr ? "التسعير" : "Pricing",
      confirmLabel: isAr ? "إضافة" : "Add column",
      isAr,
    });
    if (!label) return;
    setCompetitorColumns(ws.id, [...columns, { id: uid(), label }]);
  }

  async function renameColumn(col: CompetitorColumn) {
    const label = await prompt({
      title: isAr ? "إعادة تسمية العمود" : "Rename column",
      label: isAr ? "اسم العمود" : "Column name",
      initialValue: columnLabel(col),
      confirmLabel: isAr ? "حفظ" : "Save",
      isAr,
    });
    if (!label) return;
    setCompetitorColumns(
      ws.id,
      columns.map((c) => (c.id === col.id ? { ...c, ...(isAr ? { labelAr: label } : { label }) } : c))
    );
  }

  async function removeColumn(col: CompetitorColumn) {
    const ok = await confirm({
      title: isAr ? `إزالة عمود ${columnLabel(col)}؟` : `Remove the ${columnLabel(col)} column?`,
      body: isAr ? "تبقى القيم المكتوبة فيه محفوظة إن أعدت إضافته." : "What was written in it is kept, in case you add it back.",
      confirmLabel: isAr ? "إزالة" : "Remove",
      tone: "danger",
      isAr,
    });
    if (!ok) return;
    setCompetitorColumns(ws.id, columns.filter((c) => c.id !== col.id));
    showToast(
      isAr
        ? `أُزيل عمود ${columnLabel(col)}. القيم المكتوبة فيه لم تُحذف.`
        : `Removed the ${columnLabel(col)} column. What was written in it is kept, in case you add it back.`
    );
  }

  async function removeRow(id: string, name: string) {
    const ok = await confirm({
      title: isAr ? `إزالة \u2068${name}\u2069؟` : `Remove ${name}?`,
      body: isAr ? "يُحذف صفه وكل ما كُتب فيه." : "Its row and everything written in it are deleted.",
      confirmLabel: isAr ? "إزالة" : "Remove",
      tone: "danger",
      isAr,
    });
    if (ok) removeCompetitor(ws.id, id);
  }

  function moveColumn(index: number, delta: number) {
    const target = index + delta;
    if (target < 0 || target >= columns.length) return;
    const next = [...columns];
    [next[index], next[target]] = [next[target], next[index]];
    setCompetitorColumns(ws.id, next);
  }

  return (
    <Section
      lead
      title={isAr ? "تحليل المنافسين" : "Competitive analysis"}
      icon="chart-line"
      right={
        <div className="flex items-center gap-ctl-row">
          <Button variant="ghost" size="sm" onClick={() => setPasteOpen(true)}>
            {isAr ? "لصق جدول" : "Paste a table"}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => void addColumn()}>
            {isAr ? "+ عمود" : "+ Column"}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => addCompetitor(ws.id, { name: isAr ? "منافس جديد" : "New competitor" })}>
            {isAr ? "+ منافس" : "+ Competitor"}
          </Button>
        </div>
      }
    >
      <p className="text-[13px] -mt-1" style={{ color: "var(--text-muted)" }}>
        {isAr
          ? "أضف الأعمدة التي يُقارَن عليها هذا السوق فعلًا — السعر، دعم العربية، قناة البيع — ثم املأ الشبكة."
          : "Add the columns this market is actually compared on — price, Arabic support, channel — then fill the grid. Every cell is editable in place."}
      </p>

      {rows.length === 0 ? (
        <EmptyHint>
          {isAr
            ? "لا يوجد منافسون بعد — من الذي تنافسه هذه العلامة فعلًا؟"
            : "No competitors yet — who is this brand actually up against?"}
        </EmptyHint>
      ) : (
        <div className="overflow-x-auto -mx-1 px-1">
          <table className="w-full border-collapse" style={{ minWidth: 520 }}>
            <thead>
              <tr>
                <th className="text-start p-0" style={{ minWidth: 150 }}>
                  <span className="text-caption font-semibold uppercase px-2.5 py-2 inline-block" style={{ letterSpacing: ".06em", color: "var(--text-faint)" }}>
                    {isAr ? "المنافس" : "Competitor"}
                  </span>
                </th>
                {columns.map((col, i) => (
                  <th key={col.id} className="text-start p-0" style={{ minWidth: 160 }}>
                    <div className="flex items-center gap-ctl-row px-2.5 py-2">
                      <span className="truncate text-caption font-semibold uppercase" style={{ letterSpacing: ".06em", color: "var(--text-faint)" }}>
                        {columnLabel(col)}
                      </span>
                      {/* One ⋯ per column, like a row's: no buttons in the header cells. */}
                      <span className="ms-auto shrink-0">
                        <ActionsDropdown
                          iconOnly
                          size="sm"
                          label={isAr ? `إجراءات عمود ${columnLabel(col)}` : `${columnLabel(col)} column actions`}
                          items={[
                            { label: isAr ? "إعادة التسمية" : "Rename", icon: "pen", onSelect: () => void renameColumn(col) },
                            { label: isAr ? "نقل إلى الأمام" : "Move earlier", icon: "angle-left", disabled: i === 0, onSelect: () => moveColumn(i, -1) },
                            { label: isAr ? "نقل إلى الخلف" : "Move later", icon: "angle-right", disabled: i === columns.length - 1, onSelect: () => moveColumn(i, 1) },
                            { label: isAr ? "إزالة العمود" : "Remove column", icon: "trash", tone: "danger", onSelect: () => void removeColumn(col) },
                          ]}
                        />
                      </span>
                    </div>
                  </th>
                ))}
                <th style={{ width: 40 }} />
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id}>
                  <td className="align-top p-1">
                    <Cell
                      value={(isAr ? c.nameAr : c.name) ?? ""}
                      bold
                      label={isAr ? "اسم المنافس" : "Competitor name"}
                      placeholder={isAr ? "الاسم" : "Name"}
                      onCommit={(v) => updateCompetitor(ws.id, c.id, isAr ? { nameAr: v } : { name: v })}
                    />
                  </td>
                  {columns.map((col) => (
                    <td key={col.id} className="align-top p-1">
                      <Cell
                        value={cellValue(c.id, col.id)}
                        label={`${col.label} — ${(isAr ? c.nameAr : c.name) || (isAr ? "منافس بلا اسم" : "unnamed competitor")}`}
                        placeholder="—"
                        onCommit={(v) => writeCell(c.id, col.id, v)}
                      />
                    </td>
                  ))}
                  <td className="align-top p-1">
                    <ActionsDropdown
                      iconOnly
                      size="sm"
                      label={isAr ? `إجراءات ${c.nameAr || c.name || "المنافس"}` : `${c.name || "Competitor"} actions`}
                      items={[{ label: isAr ? "إزالة المنافس" : "Remove competitor", icon: "trash", tone: "danger", onSelect: () => void removeRow(c.id, (isAr ? c.nameAr : c.name) || (isAr ? "هذا المنافس" : "this competitor")) }]}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pasteOpen && <PasteTableModal ws={ws} lang={lang} onClose={() => setPasteOpen(false)} />}
    </Section>
  );
}

/** One editable grid cell: grows with its content, commits on blur. */
function Cell({
  value,
  placeholder,
  label,
  bold,
  onCommit,
}: {
  value: string;
  placeholder: string;
  /**
   * Which cell this is, as a sentence.
   *
   * A grid of boxes whose only name is "—" is the worst case for reading a
   * table without seeing it: the row and column headers are on screen but
   * nothing connects them to the box you are typing in.
   */
  label: string;
  bold?: boolean;
  onCommit: (v: string) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <AutoTextarea
      minRows={1}
      caretAtEnd={false}
      value={draft ?? value}
      aria-label={label}
      placeholder={placeholder}
      onChange={setDraft}
      onBlur={() => {
        if (draft !== null && draft !== value) onCommit(draft.trim());
        setDraft(null);
      }}
      // The compact kit field (MARKYOS_UI §2.6), like every other grid cell editor.
      className={`mk-field mk-field-sm w-full ${bold ? "font-medium" : "font-normal text-text-secondary"}`}
    />
  );
}

/**
 * A pasted grid as columns and competitors, written into `lang`: the header
 * row names the columns, each row's first cell names the competitor.
 */
export function pastedTable(header: string[], body: string[][], lang: Lang, makeId: () => string) {
  const ar = lang === "ar";
  const columns: CompetitorColumn[] = header.slice(1).map((label) =>
    ar ? { id: makeId(), label: "", labelAr: label || "عمود" } : { id: makeId(), label: label || "Column" }
  );
  const competitors = body.map((row) => {
    const cells: Record<string, string> = {};
    columns.forEach((col, i) => {
      cells[col.id] = row[i + 1] ?? "";
    });
    const name = row[0] || "—";
    return ar ? { name: "", nameAr: name, cells: {}, cellsAr: cells } : { name, cells };
  });
  return { columns, competitors };
}

/**
 * Builds the whole table from a spreadsheet paste.
 *
 * Studios keep this analysis in Sheets or Excel long before it reaches a
 * guideline, and retyping a 6×5 grid cell by cell is the reason it never gets
 * moved. Tab-separated is what both actually put on the clipboard.
 */
function PasteTableModal({ ws, lang, onClose }: { ws: Workspace; lang: Lang; onClose: () => void }) {
  const { setCompetitorColumns, addCompetitor, removeCompetitor, uiLang } = useAppActions();
  const { showToast } = useToast();
  const [text, setText] = useState("");
  const [replace, setReplace] = useState(true);
  const existing = useRef(ws.strategy.competitors.map((c) => c.id));

  const isAr = uiLang(ws) === "ar";
  const grid = text
    .split(/\r?\n/)
    .filter((l) => l.trim())
    .map((l) => l.split(/\t|\s*\|\s*|,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map((c) => c.trim().replace(/^"|"$/g, "")));

  const header = grid[0] ?? [];
  const body = grid.slice(1);

  function apply() {
    if (header.length < 2 || body.length === 0) {
      showToast(
        isAr ? "يحتاج الجدول إلى صف عناوين وصف بيانات واحد على الأقل." : "Needs a header row and at least one data row.",
        "danger"
      );
      return;
    }
    // Into the language being edited, headers included (audit, 13 Dec 2026):
    // an Arabic paste fills the Arabic copy, and the English is left to write.
    const { columns: cols, competitors } = pastedTable(header, body, lang, uid);
    setCompetitorColumns(ws.id, cols);
    if (replace) for (const id of existing.current) removeCompetitor(ws.id, id);
    for (const competitor of competitors) addCompetitor(ws.id, competitor);
    showToast(
      isAr ? `أُضيف ${body.length} منافسًا في ${cols.length} عمودًا.` : `Built ${body.length} rows × ${cols.length} columns.`,
      "success"
    );
    onClose();
  }

  return (
    <Modal size="md" onClose={onClose} title={isAr ? "لصق جدول" : "Paste a table"} description={isAr
                ? "انسخ من Excel أو Google Sheets والصق هنا. الصف الأول هو العناوين، والعمود الأول هو اسم المنافس."
                : "Copy from Excel or Google Sheets and paste. First row = column names, first column = competitor name."}>
      <textarea
        autoFocus
        dir="auto"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={7}
        placeholder={"Competitor\tPrice\tArabic support\nDual Studio\t$$\tNone"}
        className="mk-field resize-y bidi-auto tabular-nums"
      />

      {grid.length > 0 && (
        <div className="rounded-card p-3 overflow-x-auto" style={{ background: "var(--surface-1)" }}>
          <table className="border-collapse text-[11.5px]">
            <tbody>
              {grid.slice(0, 6).map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => (
                    <td
                      key={ci}
                      className="px-2.5 py-1.5 whitespace-nowrap"
                      style={{
                        boxShadow: "inset 0 0 0 1px var(--hairline)",
                        fontWeight: ri === 0 || ci === 0 ? 600 : 400,
                        color: ri === 0 ? "var(--text)" : "var(--text-secondary)",
                      }}
                    >
                      {cell || "—"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="text-caption mt-2" style={{ color: "var(--text-faint)" }}>
            {isAr
              ? `${body.length} صفًا × ${Math.max(0, header.length - 1)} عمودًا`
              : `${body.length} competitor${body.length === 1 ? "" : "s"} × ${Math.max(0, header.length - 1)} column${header.length - 1 === 1 ? "" : "s"}`}
          </div>
        </div>
      )}

      <label className="flex items-center gap-ctl-icon text-[12.5px] cursor-pointer" style={{ color: "var(--text-secondary)" }}>
        <input type="checkbox" checked={replace} onChange={(e) => setReplace(e.target.checked)} />
        {isAr ? "استبدل المنافسين الحاليين" : "Replace the competitors already in the table"}
      </label>

      <div className="flex items-center justify-end gap-ctl-row">
        <Button variant="secondary" size="md" onClick={onClose}>
          {isAr ? "إلغاء" : "Cancel"}
        </Button>
        <Button variant="primary" size="md" onClick={apply} disabled={body.length === 0}>
          {isAr ? "بناء الجدول" : "Build the table"}
        </Button>
      </div>
    </Modal>
  );
}
