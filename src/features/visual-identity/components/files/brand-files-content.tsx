"use client";

import { type ReactNode, useMemo, useRef, useState } from "react";
import { Button, IconButton, PageHeader, SearchField, SegmentedControl, SortControl, ToggleButton } from "@/components/ui";
import { useAppActions } from "@/contexts/AppContext";
import { useToast, useDialog, Icon, EmptyHint, EmptyState, Modal } from "@/components/ui";
import { AssetThumb } from "@/components/ui";
import { Asset, AssetStatus, AssetType, SlotKind, Workspace } from "@/types";
import { fileToDataUrl, formatBytes, formatRelative } from "@/lib/utils";
import { fontMetaFromFileName, isFontFile } from "../../utils/font-file";
import { BulkBar, downloadFiles } from "./bulk-bar";
import { FOLDERS, FolderCards, type FolderKey, folderOf, formatsOf } from "./asset-folders";

const TYPE_META: Record<AssetType | "logo", { label: string; arLabel: string; icon: string }> = {
  logo: { label: "Logo", arLabel: "شعار", icon: "shapes" },
  photo: { label: "Photo", arLabel: "صورة", icon: "palette" },
  icon: { label: "Icon", arLabel: "أيقونة", icon: "shapes" },
  pattern: { label: "Pattern", arLabel: "نمط", icon: "shapes" },
  graphic: { label: "Graphic", arLabel: "رسم", icon: "shapes" },
  illustration: { label: "Illustration", arLabel: "رسم توضيحي", icon: "palette" },
  pdf: { label: "PDF", arLabel: "PDF", icon: "file-alt" },
  font: { label: "Font", arLabel: "خط", icon: "font" },
  mockup: { label: "Mockup", arLabel: "نموذج", icon: "file-code" },
  export: { label: "Export", arLabel: "تصدير", icon: "download" },
};

const IMAGE_TYPES = new Set<AssetType | "logo">(["photo", "icon", "export", "logo", "pattern", "graphic", "illustration"]);

/** Every type a file can be re-filed as — "logo" isn't one, it's a fixed slot. */
const EDITABLE_TYPES: AssetType[] = [
  "photo",
  "icon",
  "pattern",
  "graphic",
  "illustration",
  "mockup",
  "font",
  "pdf",
  "export",
];

function inferType(file: File): AssetType {
  const name = file.name.toLowerCase();
  if (file.type === "application/pdf" || name.endsWith(".pdf")) return "pdf";
  if (isFontFile(file)) return "font";
  if (name.includes("icon")) return "icon";
  if (file.type.startsWith("image/")) return "photo";
  return "export";
}

/**
 * Only approved files reach a published guideline, an export or a public
 * route — `publishGuideline` filters the snapshot on exactly this field. The
 * colours follow that meaning: exploration is a warning because it is the one
 * state that must never be handed to a client by accident.
 */
const STATUS_META: Record<AssetStatus, { label: string; arLabel: string; tone: "success" | "warning" | "neutral" }> = {
  approved: { label: "Approved", arLabel: "معتمد", tone: "success" },
  exploration: { label: "Exploration", arLabel: "استكشاف", tone: "warning" },
  archived: { label: "Archived", arLabel: "مؤرشف", tone: "neutral" },
};

type SortKey = "newest" | "oldest" | "name" | "largest";

const SORT_META: Record<SortKey, { label: string; arLabel: string }> = {
  newest: { label: "Newest first", arLabel: "الأحدث أولًا" },
  oldest: { label: "Oldest first", arLabel: "الأقدم أولًا" },
  name: { label: "Name A–Z", arLabel: "الاسم (أ–ي)" },
  largest: { label: "Largest first", arLabel: "الأكبر حجمًا أولًا" },
};

const SORTERS: Record<SortKey, (a: Row, b: Row) => number> = {
  newest: (a, b) => b.uploadedAt - a.uploadedAt,
  oldest: (a, b) => a.uploadedAt - b.uploadedAt,
  // Numeric so `logo-2.svg` sorts before `logo-10.svg`, and locale-aware so an
  // Arabic filename sorts by its own alphabet rather than by code point.
  name: (a, b) => a.fileName.localeCompare(b.fileName, undefined, { numeric: true, sensitivity: "base" }),
  largest: (a, b) => b.sizeKB - a.sizeKB,
};

interface Row {
  key: string;
  source: "manager" | "logo";
  type: AssetType | "logo";
  fileName: string;
  url?: string;
  sizeKB: number;
  tags: string[];
  uploadedAt: number;
  asset?: Asset;
}

/**
 * `title` follows where the library is opened: "Assets" from the sidebar's
 * Assets page, "Brand files" as the Visual identity tab of the same name.
 */
export function BrandFilesContent({ ws, onManageLogo, title = { en: "Brand files", ar: "ملفات الهوية" } }: { ws: Workspace; onManageLogo: () => void; title?: { en: string; ar: string } }) {
  const { addAsset, removeAsset, setAssetTags, uiLang } = useAppActions();
  const { showToast } = useToast();
  const { confirm } = useDialog();
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<AssetType | "logo" | "all">("all");
  const [statusFilter, setStatusFilter] = useState<AssetStatus | "all">("all");
  const [tagFilter, setTagFilter] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [detail, setDetail] = useState<Asset | null>(null);
  const [sort, setSort] = useState<SortKey>("newest");
  // The folder cards filter by group of types; the grid groups files under the folders (Stitch c9).
  const [folder, setFolder] = useState<FolderKey | "all">("all");
  const [view, setView] = useState<"grid" | "list">("grid");
  // Counts the nested dragenter/dragleave pairs the browser fires as the
  // pointer crosses child elements — a plain boolean flickers off the moment
  // the cursor moves over a card inside the drop zone.
  const [dragDepth, setDragDepth] = useState(0);

  const rows: Row[] = useMemo(() => {
    const logoRows: Row[] = (Object.keys(ws.logo) as SlotKind[])
      .filter((k) => ws.logo[k].phase === "attached")
      .map((k) => ({
        key: `logo-${k}`,
        source: "logo",
        type: "logo",
        fileName: ws.logo[k].fileName || k,
        url: ws.logo[k].url,
        sizeKB: ws.logo[k].fileSizeKB ?? 0,
        tags: [k],
        uploadedAt: ws.updatedAt,
      }));
    const managerRows: Row[] = ws.assets.map((a) => ({
      key: a.id,
      source: "manager",
      type: a.type,
      fileName: a.fileName,
      url: a.url,
      sizeKB: a.sizeKB,
      tags: a.tags,
      uploadedAt: a.uploadedAt,
      asset: a,
    }));
    return [...logoRows, ...managerRows].sort((a, b) => b.uploadedAt - a.uploadedAt);
  }, [ws]);

  const allTags = useMemo(() => [...new Set(rows.flatMap((r) => r.tags))].sort(), [rows]);

  /**
   * How many files each type and each status would give you.
   *
   * Counted against every filter *except the one being counted*, which is what
   * a facet count means: "Logo 2" answers "what happens if I press this",
   * not "how many logos exist in some other state".
   *
   * These exist because the row offered twelve type filters and two status
   * filters whatever the workspace held, and this workspace holds three kinds
   * of file. Eleven of those chips could only ever produce "No assets match" —
   * a control whose entire function is to empty the screen. Hick's Law charges
   * for every one of them, and each dead one also costs the trust that the
   * others are worth pressing.
   */
  const facets = useMemo(() => {
    const matchesText = (r: Row) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return r.fileName.toLowerCase().includes(q) || r.tags.some((t) => t.toLowerCase().includes(q));
    };
    const matchesTag = (r: Row) => !tagFilter || r.tags.includes(tagFilter);
    const matchesStatus = (r: Row) =>
      statusFilter === "all" || (!!r.asset && r.asset.status === statusFilter);
    const matchesType = (r: Row) => typeFilter === "all" || r.type === typeFilter;

    const byType = new Map<string, number>();
    const byStatus = new Map<string, number>();
    for (const r of rows) {
      if (matchesText(r) && matchesTag(r) && matchesStatus(r)) {
        byType.set(r.type, (byType.get(r.type) ?? 0) + 1);
      }
      if (matchesText(r) && matchesTag(r) && matchesType(r) && r.asset) {
        byStatus.set(r.asset.status, (byStatus.get(r.asset.status) ?? 0) + 1);
      }
    }
    return { byType, byStatus };
  }, [rows, query, tagFilter, statusFilter, typeFilter]);

  const filtered = rows
    .filter((r) => {
      if (typeFilter !== "all" && r.type !== typeFilter) return false;
      if (folder !== "all" && folderOf(r.type) !== folder) return false;
      // The three fixed logo slots are not Assets and carry no status, so a
      // status filter simply doesn't apply to them — hiding them under
      // "Exploration" would imply the brand's own lockup might be provisional.
      if (statusFilter !== "all" && (!r.asset || r.asset.status !== statusFilter)) return false;
      if (tagFilter && !r.tags.includes(tagFilter)) return false;
      const q = query.trim().toLowerCase();
      // Tags are searched as well as filenames: people name a file
      // `export-final-2.png` and then tag it "hero", and the tag is the part
      // they remember.
      if (q && !r.fileName.toLowerCase().includes(q) && !r.tags.some((t) => t.toLowerCase().includes(q))) return false;
      return true;
    })
    .sort(SORTERS[sort]);

  const isAr = uiLang(ws) === "ar";

  // Each folder's count and formats, from the files the other filters leave.
  const folderStats = useMemo(() => {
    const counts = { marks: 0, type: 0, imagery: 0, documents: 0 } as Record<FolderKey, number>;
    const names = { marks: [], type: [], imagery: [], documents: [] } as Record<FolderKey, string[]>;
    const q = query.trim().toLowerCase();
    for (const r of rows) {
      if (statusFilter !== "all" && (!r.asset || r.asset.status !== statusFilter)) continue;
      if (tagFilter && !r.tags.includes(tagFilter)) continue;
      if (q && !r.fileName.toLowerCase().includes(q) && !r.tags.some((t) => t.toLowerCase().includes(q))) continue;
      const k = folderOf(r.type);
      counts[k] += 1;
      names[k].push(r.fileName);
    }
    const formats = Object.fromEntries(FOLDERS.map((f) => [f.key, formatsOf(names[f.key])])) as Record<FolderKey, string>;
    return { counts, formats };
  }, [rows, query, statusFilter, tagFilter]);

  function toggleSelect(key: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  async function handleUpload(files: FileList) {
    // Snapshot the list up front — the input's onChange resets e.target.value
    // right after calling this, which also clears this same live FileList
    // object while we're still mid-await, so re-reading `files.length` later
    // would report 0 even though the upload itself already succeeded.
    const list = Array.from(files);
    for (const file of list) {
      const url = await fileToDataUrl(file);
      const type = inferType(file);
      addAsset(ws.id, {
        type,
        fileName: file.name,
        url,
        sizeKB: file.size / 1024,
        tags: [],
        // Without this, every weight of a family uploaded as its own unrelated
        // entry and `font-weight: 600` was faked by the browser instead of
        // reaching the semibold file. See lib/fontFile.ts on why the name is
        // the source and why the studio can correct it.
        ...(type === "font"
          ? { font: { ...fontMetaFromFileName(file.name), source: "upload" as const } }
          : {}),
      });
    }
    showToast(
      isAr ? `تم رفع ${list.length} ملفًا.` : `${list.length} asset${list.length === 1 ? "" : "s"} uploaded.`,
      "success",
    );
  }

  function bulkDownload() {
    const n = downloadFiles(filtered.filter((r) => selected.has(r.key)));
    showToast(isAr ? `نُزّل ${n} ملفًا.` : `Downloaded ${n} file${n === 1 ? "" : "s"}.`, "success");
    setSelected(new Set());
  }

  async function bulkDelete() {
    // The three logo slots are managed on the Logo tab and aren't Assets
    // Manager rows, so they're skipped rather than silently failing to delete.
    const targets = filtered.filter((r) => selected.has(r.key) && r.source === "manager" && r.asset);
    const skipped = filtered.filter((r) => selected.has(r.key) && r.source !== "manager").length;
    const ok = await confirm({
      title: isAr
        ? `حذف ${targets.length} ملفًا؟`
        : `Delete ${targets.length} file${targets.length === 1 ? "" : "s"}?`,
      body: isAr
        ? "تُحذف من هذه العلامة نهائيًا — لا تراجع ولا سلة محذوفات."
        : "They're removed from this brand for good — there's no undo and no trash.",
      consequences: [
        ...targets.slice(0, 6).map((r) => r.asset!.fileName),
        ...(targets.length > 6
          ? [isAr ? `و${targets.length - 6} ملفًا أخرى` : `and ${targets.length - 6} more`]
          : []),
        ...(skipped > 0
          ? [
              isAr
                ? `${skipped} من خانات الشعار ضمن التحديد ستبقى — تُدار من تبويب الشعار`
                : `${skipped} logo slot${skipped === 1 ? "" : "s"} in the selection will be kept — manage those on the Logo system tab`,
            ]
          : []),
      ],
      confirmLabel: isAr ? "حذف" : "Delete",
      tone: "danger",
      isAr,
    });
    if (!ok) return;
    for (const r of targets) removeAsset(ws.id, r.asset!.id);
    showToast(
      isAr ? `حُذف ${targets.length} ملفًا.` : `Deleted ${targets.length} file${targets.length === 1 ? "" : "s"}.`,
      "success",
    );
    setSelected(new Set());
  }

  // One file as a card in the grid.
  const renderCard = (r: Row) => (
            <div
              key={r.key}
              className="rounded-card overflow-hidden"
              /*
               * Surface step *and* hairline, which is the separation rule this
               * design system states. On the light theme the step alone is
               * #ffffff on #eeeef2 — a difference you have to look for — so a
               * grid of files read as one pale slab with no edges, and the
               * thumbnail well inside it was invisible against its own card.
               */
              style={{ background: "var(--surface-1)", boxShadow: "inset 0 0 0 1px var(--hairline-strong)" }}
            >
              <div
                className="h-[110px] relative grid place-items-center overflow-hidden rounded-t-card"
                style={{ background: "var(--surface-2)", boxShadow: "inset 0 -1px 0 var(--hairline)" }}
              >
                {IMAGE_TYPES.has(r.type) && r.url ? (
                  // Measured against `--surface-2` — the well it is actually
                  // drawn in — rather than against "is the theme dark". Those
                  // are different grounds, and the thumbnail is the only way to
                  // tell two files apart here.
                  <AssetThumb
                    src={r.url}
                    alt=""
                    ground="--surface-2"
                    adapt={r.type !== "photo"}
                    // A photo fills its tile, so two photos can be told apart at
                    // a glance; marks and graphics stay whole, never cropped.
                    style={r.type === "photo" ? { width: "100%", height: "100%", objectFit: "cover" } : { maxHeight: 80, maxWidth: "80%" }}
                  />
                ) : (
                  <Icon name={TYPE_META[r.type].icon} size={26} style={{ color: "var(--text-faint)" }} />
                )}
                {/* The box stays 18px; the button around it is 28, so the
                    target is comfortable without the tick growing into the
                    thumbnail it sits on. */}
                <button /* button-audit-ignore: an 18px tick box over the file's thumbnail */
                  type="button"
                  onClick={() => toggleSelect(r.key)}
                  aria-label={isAr ? `تحديد ${r.fileName}` : `Select ${r.fileName}`}
                  aria-pressed={selected.has(r.key)}
                  className="absolute top-[5px] start-[5px] w-[28px] h-ctl-xs grid place-items-center cursor-pointer"
                >
                  <span
                    className="w-[18px] h-[18px] rounded-sm grid place-items-center"
                    style={{
                      // Unticked is an empty box on the card colour: the dark
                      // scrim it used to sit on read as already ticked.
                      background: selected.has(r.key) ? "var(--accent)" : "var(--surface-1)",
                      boxShadow: selected.has(r.key) ? "none" : "inset 0 0 0 1.5px var(--hairline-strong)",
                    }}
                  >
                    {selected.has(r.key) && <Icon name="check" size={12} style={{ color: "var(--accent-ink)" }} />}
                  </span>
                </button>
                {/* Approved is the norm and needs no badge; the two states that
                    change what happens to a file on publish do. Marked
                    aria-hidden because the same word is announced as part of
                    the details button's label below, and hearing it twice per
                    card makes a grid of files tedious to listen through. */}
                {r.asset && r.asset.status !== "approved" && (
                  <span
                    aria-hidden="true"
                    className="absolute top-[7px] end-[7px] text-caption font-semibold px-1.5 py-[3px] rounded-sm"
                    style={{
                      background: r.asset.status === "exploration" ? "var(--warning)" : "var(--surface-3)",
                      color: r.asset.status === "exploration" ? "var(--status-ink)" : "var(--text-muted)",
                    }}
                  >
                    {isAr ? STATUS_META[r.asset.status].arLabel : STATUS_META[r.asset.status].label}
                  </span>
                )}
              </div>
              <div className="p-3 flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-ctl-row">
                  <span className="text-[12px] font-medium truncate">{r.fileName}</span>
                  {r.source === "manager" && r.asset && (
                    <IconButton
                      icon="ellipsis-h"
                      iconSize={16}
                      size="xs"
                      onClick={() => setDetail(r.asset!)}
                      label={
                        isAr
                          ? `تفاصيل ${r.fileName} — ${STATUS_META[r.asset.status].arLabel}`
                          : `Details for ${r.fileName} — ${STATUS_META[r.asset.status].label}`
                      }
                    />
                  )}
                </div>
                <div className="flex items-center gap-ctl-row flex-wrap">
                  <span className="text-caption font-semibold px-1.5 py-[3px] rounded-sm" style={{ background: "var(--surface-2)", color: "var(--text-faint)" }}>
                    {isAr ? TYPE_META[r.type].arLabel : TYPE_META[r.type].label}
                  </span>
                  <span className="text-caption" style={{ fontFamily: "ui-monospace, Menlo, monospace", color: "var(--text-faint)" }}>
                    {formatBytes(r.sizeKB)}
                  </span>
                </div>
                {r.source === "logo" && (
                  <Button variant="ghost" size="sm" onClick={onManageLogo} className="self-start">
                    {isAr ? "الإدارة من تبويب الشعار" : "Manage on Logo system"}
                  </Button>
                )}
              </div>
            </div>
  );

  // One file as a row in the list view: thumbnail, name, type, size, date and its details.
  const renderRow = (r: Row) => (
    <li key={r.key} className="flex items-center gap-space-4 bg-surface-0 px-space-5 py-space-3">
      <button /* button-audit-ignore: the row's tick box, as on the card */
        type="button"
        onClick={() => toggleSelect(r.key)}
        aria-label={isAr ? `تحديد ${r.fileName}` : `Select ${r.fileName}`}
        aria-pressed={selected.has(r.key)}
        className="grid size-ctl-xs shrink-0 cursor-pointer place-items-center"
      >
        <span className={`grid size-4 place-items-center rounded-sm ${selected.has(r.key) ? "bg-accent" : "bg-surface-0 shadow-[inset_0_0_0_1.5px_var(--hairline-strong)]"}`}>
          {selected.has(r.key) && <Icon name="check" size={16} className="text-accent-ink" />}
        </span>
      </button>
      <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-control bg-canvas">
        {IMAGE_TYPES.has(r.type) && r.url ? (
          <AssetThumb src={r.url} alt="" ground="--canvas" adapt={r.type !== "photo"} style={r.type === "photo" ? { width: "100%", height: "100%", objectFit: "cover" } : { maxHeight: 28, maxWidth: "80%" }} />
        ) : (
          <Icon name={TYPE_META[r.type].icon} size={18} className="text-text-faint" />
        )}
      </span>
      <span dir="auto" className="bidi-auto min-w-0 flex-1 truncate font-mono text-caption text-text">{r.fileName}</span>
      <span className="hidden text-caption text-text-muted sm:inline">{isAr ? TYPE_META[r.type].arLabel : TYPE_META[r.type].label}</span>
      {r.asset && r.asset.status !== "approved" && (
        <span className="text-caption text-text-muted">{isAr ? STATUS_META[r.asset.status].arLabel : STATUS_META[r.asset.status].label}</span>
      )}
      <span className="w-16 shrink-0 text-end font-mono text-caption text-text-faint">{formatBytes(r.sizeKB)}</span>
      <span className="hidden w-24 shrink-0 text-end text-caption text-text-faint md:inline">{formatRelative(r.uploadedAt)}</span>
      {r.source === "manager" && r.asset ? (
        <IconButton icon="ellipsis-h" iconSize={16} size="xs" onClick={() => setDetail(r.asset!)}
          label={isAr ? `تفاصيل ${r.fileName} — ${STATUS_META[r.asset.status].arLabel}` : `Details for ${r.fileName} — ${STATUS_META[r.asset.status].label}`} />
      ) : (
        <Button variant="ghost" size="sm" onClick={onManageLogo}>{isAr ? "تبويب الشعار" : "Logo system"}</Button>
      )}
    </li>
  );

  return (
    <div
      className="flex-1 min-h-0 px-space-8 py-space-8 flex flex-col gap-5 overflow-auto relative"
      // Dropping files anywhere on the page uploads them. The button stays,
      // because drag-and-drop is undiscoverable on its own and impossible with
      // a keyboard.
      onDragEnter={(e) => {
        if (!e.dataTransfer.types.includes("Files")) return;
        e.preventDefault();
        setDragDepth((d) => d + 1);
      }}
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes("Files")) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "copy";
      }}
      onDragLeave={() => setDragDepth((d) => Math.max(0, d - 1))}
      onDrop={(e) => {
        if (!e.dataTransfer.files?.length) return;
        e.preventDefault();
        setDragDepth(0);
        handleUpload(e.dataTransfer.files);
      }}
    >
      {dragDepth > 0 && (
        <div
          className="absolute inset-4 z-20 rounded-card grid place-items-center pointer-events-none animate-fade-in"
          style={{ background: "var(--accent-soft)", boxShadow: "inset 0 0 0 2px var(--accent)" }}
        >
          <span className="flex items-center gap-ctl-row text-[14px] font-semibold" style={{ color: "var(--accent-text)" }}>
            <Icon name="upload" size={16} />
            {isAr ? "أفلِت للرفع" : "Drop to upload"}
          </span>
        </div>
      )}
      <PageHeader
        title={isAr ? title.ar : title.en}
        description={isAr
              ? "شعاراتك وخطوطك وصورك في مكتبة واحدة. أعد استخدام الملفات نفسها في أنحاء هوية علامتك."
              : "Keep your logos, fonts and images in one library. Reuse the same files throughout your brand identity."}
        actions={<>
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) handleUpload(e.target.files);
            e.target.value = "";
          }}
        />
        <Button variant="primary" icon={<Icon name="upload" size={18} />} onClick={() => inputRef.current?.click()} className="shrink-0">
          {isAr ? "رفع ملف" : "Upload asset"}
        </Button>
        </>}
      />

      {rows.length > 0 && (
        <FolderCards counts={folderStats.counts} formats={folderStats.formats} active={folder} onSelect={setFolder} isAr={isAr} />
      )}

      <div className="flex items-center gap-ctl-row flex-wrap">
        <SearchField
          label={isAr ? "ابحث في الأسماء والوسوم" : "Search names and tags"}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={isAr ? "ابحث في الأسماء والوسوم" : "Search names and tags"}
        />
        <SortControl
          label={isAr ? "ترتيب الملفات" : "Sort files"}
          hideLabel
          defaultLabel={isAr ? SORT_META.newest.arLabel : SORT_META.newest.label}
          value={sort === "newest" ? "" : sort}
          onChange={(value) => setSort((value || "newest") as SortKey)}
          options={(["oldest", "name", "largest"] as const).map((k) => ({ value: k, label: isAr ? SORT_META[k].arLabel : SORT_META[k].label }))}
        />
        {folder !== "all" && (
          <Button variant="primary" size="sm" onClick={() => setFolder("all")}>
            {isAr ? `عرض الكل (${rows.length})` : `View all (${rows.length})`}
          </Button>
        )}
        <div className="ms-auto">
          <SegmentedControl
            label={isAr ? "طريقة العرض" : "View"}
            options={[
              { value: "grid", label: isAr ? "شبكة" : "Grid", icon: "th-large" },
              { value: "list", label: isAr ? "قائمة" : "List", icon: "list-ul" },
            ]}
            value={view}
            onChange={(v) => setView(v as "grid" | "list")}
          />
        </div>
      </div>

      {/* Type, status and tags each on a labelled row: run together, a status
          chip read like one more file type. On a phone each row scrolls
          sideways instead of stacking five rows of chips above the files. */}
      <div className="flex flex-col gap-space-3">
        {(Object.keys(STATUS_META) as AssetStatus[]).some((s) => (facets.byStatus.get(s) ?? 0) > 0 || statusFilter === s) && (
          <FilterRow label={isAr ? "الحالة" : "Status"}>
            {(Object.keys(STATUS_META) as AssetStatus[])
              .filter((s) => (facets.byStatus.get(s) ?? 0) > 0 || statusFilter === s)
              .map((s) => (
                <Chip
                  key={s}
                  label={isAr ? STATUS_META[s].arLabel : STATUS_META[s].label}
                  count={facets.byStatus.get(s) ?? 0}
                  active={statusFilter === s}
                  onClick={() => setStatusFilter(statusFilter === s ? "all" : s)}
                />
              ))}
          </FilterRow>
        )}
        {allTags.length > 0 && (
          <FilterRow label={isAr ? "الوسوم" : "Tags"}>
            {allTags.map((tag) => (
              <Chip key={tag} label={`#${tag}`} active={tagFilter === tag} onClick={() => setTagFilter(tagFilter === tag ? null : tag)} />
            ))}
          </FilterRow>
        )}
      </div>

      {selected.size > 0 && (
        <BulkBar
          count={selected.size}
          total={filtered.length}
          isAr={isAr}
          onSelectAll={() => setSelected(new Set(filtered.map((r) => r.key)))}
          onClear={() => setSelected(new Set())}
          onDownload={bulkDownload}
          onDelete={() => void bulkDelete()}
        />
      )}

      {/*
       * Two different empty screens, which used to share one sentence.
       *
       * "No assets match. Upload something, or clear the filters." was shown to
       * a workspace with nothing in it at all — where there are no filters to
       * clear, and being told to clear them sends somebody hunting for a
       * control that is not there. A message has to diagnose the state it is
       * actually in; the one below says which of the two this is, and the
       * filtered one carries the way out rather than describing it.
       */}
      {filtered.length === 0 && rows.length === 0 ? (
        // The header already carries Upload, so the empty state explains rather than repeating the button.
        <EmptyState
          icon="file-alt"
          title={isAr ? "لا ملفات بعد." : "No files yet."}
          description={isAr
            ? "ارفع ملفات الشعار والخطوط والصور وملفات التصدير التي تملكها هذه العلامة؛ تقرأ منها كل تبويبات الهوية البصرية."
            : "Upload the logo files, fonts, photography and exports this brand owns; every Visual identity tab reads from them."}
        />
      ) : filtered.length === 0 ? (
        <div className="flex items-center gap-ctl-row flex-wrap">
          <EmptyHint>{isAr ? "لا ملف يطابق هذه المرشحات." : "No file matches these filters."}</EmptyHint>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setQuery("");
              setTypeFilter("all");
              setFolder("all");
              setStatusFilter("all");
              setTagFilter(null);
            }}
          >
            {isAr ? "امسح المرشحات" : "Clear filters"}
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-space-8">
          {FOLDERS.map((f, n) => ({ f, n, list: filtered.filter((r) => folderOf(r.type) === f.key) }))
            .filter((g) => g.list.length > 0)
            .map(({ f, n, list }) => (
              <section key={f.key} aria-labelledby={`folder-${f.key}`} className="flex flex-col gap-space-4">
                <div className="flex items-center justify-between gap-ctl-row pb-space-3 shadow-rule-b">
                  <h2 id={`folder-${f.key}`} className="text-h5 font-bold text-text">
                    <span className="tabular-nums">{String(n + 1).padStart(2, "0")}</span> · {isAr ? f.arLabel : f.label}
                  </h2>
                  {/* The whole folder at once, like the comp's "download logo pack". */}
                  {list.some((r) => r.url) ? (
                    <Button variant="ghost" size="sm" icon={<Icon name="download" size={16} />} onClick={() => {
                      const got = downloadFiles(list);
                      showToast(isAr ? `نُزّل ${got} ملفًا.` : `Downloaded ${got} file${got === 1 ? "" : "s"}.`, "success");
                    }}>
                      {isAr ? `تنزيل المجلد (${list.length})` : `Download folder (${list.length})`}
                    </Button>
                  ) : (
                    <span className="font-mono text-caption text-text-muted">{isAr ? `${list.length} ملفات` : `${list.length} files`}</span>
                  )}
                </div>
                {view === "grid" ? (
                  <div className="grid grid-cols-2 gap-space-4 sm:grid-cols-3 lg:grid-cols-4">{list.map((r) => renderCard(r))}</div>
                ) : (
                  <ul className="divide-y divide-hairline overflow-hidden rounded-card border border-hairline">{list.map((r) => renderRow(r))}</ul>
                )}
              </section>
            ))}
        </div>
      )}

      {detail && (
        <AssetDetailModal
          workspaceId={ws.id}
          asset={detail}
          isAr={isAr}
          onClose={() => setDetail(null)}
          onDelete={() => {
            removeAsset(ws.id, detail.id);
            setDetail(null);
            showToast(isAr ? "حُذف الملف." : "Asset deleted.");
          }}
          onTagsChange={(tags) => {
            setAssetTags(ws.id, detail.id, tags);
            setDetail({ ...detail, tags });
          }}
          onTypeChange={(type) => setDetail({ ...detail, type })}
          onStatusChange={(status) => setDetail({ ...detail, status })}
        />
      )}
    </div>
  );
}

/**
 * A filter, with what it will give you.
 *
 * The count is the whole point: a chip that says "Pattern" is a question, and
 * a chip that says "Pattern 4" is an answer. `aria-pressed` because these are
 * toggles, which a screen reader could not otherwise tell from links.
 */
/** One labelled row of filter chips; scrolls sideways on a phone. */
function FilterRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    // Wraps at every width: a phone used to scroll each row sideways with
    // nothing saying there was more ("Icon", "#mono…" cut at the edge).
    <div role="group" aria-label={label} className="flex items-start gap-space-4">
      <span className="flex h-ctl-sm w-14 shrink-0 items-center text-caption text-text-muted">{label}</span>
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-ctl-row">{children}</div>
    </div>
  );
}

function Chip({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count?: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <ToggleButton variant="secondary" size="sm" pressed={active} onClick={onClick}>
      {/* Resolved against its own first strong character, so a tag chip's
          leading `#` — a neutral — stays on the tag rather than flipping to
          the far end inside an Arabic page. */}
      <span dir="auto" className="bidi-auto">{label}</span>
      {count !== undefined && (
        <span
          // No extra fade: muted text at 65% fell under 4.5:1 (axe).
          className="tabular-nums font-medium"
          style={{ fontFamily: "ui-monospace, Menlo, monospace" }}
        >
          {count}
        </span>
      )}
    </ToggleButton>
  );
}

function AssetDetailModal({
  workspaceId,
  asset,
  onClose,
  onDelete,
  onTagsChange,
  onTypeChange,
  onStatusChange,
  isAr,
}: {
  workspaceId: string;
  asset: Asset;
  onClose: () => void;
  onDelete: () => void;
  onTagsChange: (tags: string[]) => void;
  onTypeChange: (type: AssetType) => void;
  onStatusChange: (status: AssetStatus) => void;
  isAr: boolean;
}) {
  const { addAssetVersion, restoreAssetVersion, setAssetStatus, setAssetType, renameAsset } = useAppActions();
  const { showToast } = useToast();
  const [tagInput, setTagInput] = useState("");
  const [name, setName] = useState(asset.fileName);
  const versionInputRef = useRef<HTMLInputElement>(null);
  function addTag() {
    const tag = tagInput.trim();
    if (!tag || asset.tags.includes(tag)) return;
    onTagsChange([...asset.tags, tag]);
    setTagInput("");
  }

  function commitName() {
    const next = name.trim();
    if (!next || next === asset.fileName) {
      setName(asset.fileName);
      return;
    }
    renameAsset(workspaceId, asset.id, next);
    showToast(isAr ? "أُعيدت التسمية." : "Renamed.", "success");
  }

  return (
    <Modal
      size="sm"
      onClose={onClose}
      label={isAr ? `تفاصيل ${asset.fileName}` : `Details for ${asset.fileName}`}
      title={
        <input
          value={name}
          dir="auto"
          aria-label={isAr ? "اسم الملف" : "File name"}
          onChange={(e) => setName(e.target.value)}
          onBlur={commitName}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
            if (e.key === "Escape") setName(asset.fileName);
          }}
          // Reads as the drawer's title until focused; then the field's focus
          // underline says it is editable.
          className="mk-field bidi-auto -mx-ctl-px-md min-w-0 flex-1 bg-transparent text-h5 font-medium"
        />
      }
    >
      {/* Status decides whether this file can leave the studio at all.
          Publishing copies only approved assets into the snapshot that
          `/v/<slug>` serves, so moving something to Exploration removes it
          from the client's guideline at the next publish — which is the
          point, and worth saying plainly rather than leaving to be
          discovered. */}
      <div className="flex flex-col gap-1.5">
        <span className="text-caption font-medium uppercase" style={{ letterSpacing: ".08em", color: "var(--text-faint)" }}>
          {isAr ? "الحالة" : "Status"}
        </span>
        <SegmentedControl
          label={isAr ? "الحالة" : "Status"}
          options={(Object.keys(STATUS_META) as AssetStatus[]).map((s) => ({ value: s, label: isAr ? STATUS_META[s].arLabel : STATUS_META[s].label }))}
          value={asset.status}
          onChange={(s) => {
                if (s === asset.status) return;
                setAssetStatus(workspaceId, asset.id, s);
                onStatusChange(s);
                showToast(
                  s === "approved"
                    ? isAr
                      ? "معتمد — يمكن نشر هذا الملف."
                      : "Approved — this file can be published."
                    : isAr
                      ? `نُقل إلى ${STATUS_META[s].arLabel} — لن يُنشر.`
                      : `Moved to ${STATUS_META[s].label.toLowerCase()} — it won't be published.`,
                  s === "approved" ? "success" : undefined,
                );
          }}
        />
        <span dir="auto" className="bidi-auto text-caption" style={{ color: "var(--text-faint)" }}>
          {asset.status === "approved"
            ? isAr
              ? "يُدرَج عند نشر هذا الدليل."
              : "Included when this guideline is published."
            : isAr
              ? "يُستثنى من الدليل المنشور ومن ملفات التصدير وروابط المشاركة."
              : "Left out of the published guideline, exports and share links."}
        </span>
      </div>

      {/* The type decides which Visual identity tab and which guideline
          section this file appears in, so a wrong guess from the uploader
          has to be correctable — otherwise a pattern filed as "export" is
          invisible everywhere it matters. */}
      <div className="flex flex-col gap-1.5">
        <span className="text-caption font-medium uppercase" style={{ letterSpacing: ".08em", color: "var(--text-faint)" }}>
          {isAr ? "النوع" : "Type"}
        </span>
        <div className="flex flex-wrap gap-ctl-row">
          {EDITABLE_TYPES.map((t) => (
            <ToggleButton
              key={t}
              variant="secondary"
              size="sm"
              pressed={asset.type === t}
              icon={<Icon name={TYPE_META[t].icon} size={16} />}
              onClick={() => {
                if (t === asset.type) return;
                setAssetType(workspaceId, asset.id, t);
                onTypeChange(t);
                showToast(
                  isAr ? `صُنّف كـ${TYPE_META[t].arLabel}.` : `Filed as ${TYPE_META[t].label}.`,
                  "success",
                );
              }}
            >
              {isAr ? TYPE_META[t].arLabel : TYPE_META[t].label}
            </ToggleButton>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-caption font-medium uppercase" style={{ letterSpacing: ".08em", color: "var(--text-faint)" }}>{isAr ? "الوسوم" : "Tags"}</span>
        <div className="flex flex-wrap gap-ctl-row">
          {asset.tags.map((t) => (
            <span key={t} className="text-caption px-2 py-1 rounded-md flex items-center gap-ctl-row" style={{ background: "var(--surface-2)", color: "var(--text-secondary)" }}>
              {/* `dir="auto"` keeps the hash on the tag. It is a neutral
                  character, so inside an Arabic page it takes the paragraph's
                  direction and lands on the wrong end — "#export" painting as
                  "export#". Resolved against the tag's own first strong
                  character instead, a Latin tag stays a Latin token and an
                  Arabic one reads right-to-left as it should. */}
              <span dir="auto" className="bidi-auto">#{t}</span>
              <button /* button-audit-ignore: the remove mark inside a tag chip, part of the tag */ type="button" onClick={() => onTagsChange(asset.tags.filter((x) => x !== t))} className="mk-icon-btn mk-danger-hover cursor-pointer" aria-label={isAr ? `أزل ${t}` : `Remove ${t}`}>
                <Icon name="times" size={9} />
              </button>
            </span>
          ))}
          <input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
            placeholder={isAr ? "أضف وسمًا…" : "add a tag…"}
            aria-label={isAr ? "أضف وسمًا" : "Add a tag"}
            className="mk-field mk-field-sm w-[100px]"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <span className="text-caption font-medium uppercase" style={{ letterSpacing: ".08em", color: "var(--text-faint)" }}>{isAr ? "سجل الإصدارات" : "Version history"}</span>
          <input
            ref={versionInputRef}
            type="file"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (file) {
                const url = await fileToDataUrl(file);
                addAssetVersion(workspaceId, asset.id, { url, fileName: file.name, sizeKB: file.size / 1024 });
                showToast(isAr ? "رُفع إصدار جديد." : "New version uploaded.", "success");
                onClose();
              }
              e.target.value = "";
            }}
          />
          <Button variant="ghost" size="sm" onClick={() => versionInputRef.current?.click()}>
            {isAr ? "رفع إصدار جديد" : "Upload new version"}
          </Button>
        </div>
        {asset.versions.length === 0 ? (
          <span className="text-[12px]" style={{ color: "var(--text-faint)" }}>
            {isAr ? "الإصدار الحالي فقط — لا سجل بعد." : "Current version only — no history yet."}
          </span>
        ) : (
          <div className="flex flex-col gap-1.5">
            {asset.versions.map((v) => (
              <div key={v.id} className="flex items-center justify-between text-[12px] rounded-lg px-2.5 py-2" style={{ background: "var(--surface-2)" }}>
                <span className="truncate" style={{ color: "var(--text-secondary)" }}>{v.fileName}</span>
                <div className="flex items-center gap-ctl-row shrink-0">
                  <span style={{ color: "var(--text-faint)" }}>{formatRelative(v.createdAt)}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      restoreAssetVersion(workspaceId, asset.id, v.id);
                      showToast(isAr ? "استُعيد الإصدار." : "Version restored.", "success");
                      onClose();
                    }}
                  >
                    {isAr ? "استعادة" : "Restore"}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Button variant="danger" size="md" block onClick={onDelete} className="mt-1">
        {isAr ? "حذف الملف" : "Delete asset"}
      </Button>
    </Modal>
  );
}
