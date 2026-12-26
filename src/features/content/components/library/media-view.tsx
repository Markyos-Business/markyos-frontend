"use client";

import { useEffect, useRef, useState } from "react";
import { Badge, Button, EmptyState, FilterSelectField, Icon, InputField, PageHeader, SearchField, Skeleton, UploadButton, useDialog, useToast } from "@/components/ui";
import { useRequest } from "@/hooks/useRequest";
import { errorText } from "@/lib/api/errorText";
import { formatBytes } from "@/lib/utils";
import { deleteMedia, listMedia, updateMedia, uploadMedia } from "../../api/content.api";
import { useContentLang } from "../../hooks/use-content-lang";
import { useContentMe } from "../../hooks/use-content-me";
import { useRemove } from "../../hooks/use-remove";
import type { MediaItem } from "../../types";

const isImage = (m: MediaItem) => m.contentType.startsWith("image/");
const facts = (m: MediaItem) => [m.width && m.height ? `${m.width}×${m.height}` : null, formatBytes(m.size / 1024)].filter(Boolean).join(" · ");

/** Every file the website uses, with the open one's description beside the list (Stitch f9). */
export function MediaView() {
  const { lang, c } = useContentLang();
  const t = c.media;
  const me = useContentMe();
  const media = useRequest(listMedia, "content-media");
  const { showToast } = useToast();
  const { confirm } = useDialog();
  const [openId, setOpenId] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("");

  const upload = async (files: File[]) => {
    setUploading(true);
    try {
      for (const file of files) await uploadMedia(file);
      media.reload();
    } catch (e: unknown) {
      showToast(errorText(e, lang), "danger");
    } finally {
      setUploading(false);
    }
  };

  const open = async (id: string | null) => {
    if (id === openId) return;
    if (dirty && !(await confirm({ title: t.discard.title, body: t.discard.body, confirmLabel: t.discard.confirm, tone: "danger" }))) return;
    setDirty(false);
    setOpenId(id);
  };

  const all = media.data ?? [];
  const term = q.trim().toLowerCase();
  const shown = all.filter(
    (m) => (!kind || (kind === "image") === isImage(m)) && (!term || [m.fileName, m.altEn, m.altAr].some((text) => text.toLowerCase().includes(term))),
  );
  const selected = all.find((m) => m.id === openId);

  return (
    <div className="flex flex-col gap-space-8">
      <PageHeader
        title={t.title}
        description={
          <span className="flex flex-wrap items-center gap-space-4">
            {t.description}
            {media.data && <Badge>{t.count(all.length)}</Badge>}
          </span>
        }
        actions={
          me.data?.canContribute ? (
            <UploadButton variant="primary" multiple onFiles={(files) => void upload(files)} disabled={uploading} icon={<Icon name="upload" size={18} />}>
              {t.upload}
            </UploadButton>
          ) : undefined
        }
      />
      {media.loading && !media.data && <Skeleton className="h-64 rounded-card" />}
      {media.data && all.length === 0 && <EmptyState icon="image" title={t.empty} description="" />}
      {all.length > 0 && (
        <div className="grid grid-cols-1 items-start gap-space-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="flex min-w-0 flex-col gap-space-6">
            <div className="mk-field-row flex flex-wrap items-end gap-ctl-row">
              <div className="min-w-0 flex-1"><SearchField fullWidth label={t.search} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.search} /></div>
              <FilterSelectField label={t.kind} value={kind} onChange={setKind} options={[{ value: "", label: t.kinds.all }, { value: "image", label: t.kinds.image }, { value: "file", label: t.kinds.file }]} />
            </div>
            {shown.length === 0 && <EmptyState icon="search" title={t.noMatch} description="" />}
            <ul className="grid grid-cols-2 gap-space-6 sm:grid-cols-3 2xl:grid-cols-4">
              {shown.map((m) => {
                const alt = lang === "ar" ? m.altAr || m.altEn : m.altEn || m.altAr;
                const on = m.id === openId;
                return (
                  <li key={m.id}>
                    <button /* button-audit-ignore: a media card that opens the item */
                      type="button"
                      aria-pressed={on}
                      onClick={() => void open(m.id)}
                      className={`flex w-full flex-col overflow-hidden rounded-card border bg-canvas text-start ${on ? "border-text ring-1 ring-text" : "border-hairline"}`}
                    >
                      {isImage(m) ? (
                        // eslint-disable-next-line @next/next/no-img-element -- media from the content store, any host
                        <img src={m.url} alt={alt} className="aspect-video w-full bg-surface-2 object-cover" />
                      ) : (
                        <span className="grid aspect-video w-full place-items-center bg-surface-2 text-text-muted">
                          <Icon name="file-alt" size={22} />
                        </span>
                      )}
                      <span className="flex w-full flex-col gap-space-1 p-space-4">
                        <span dir="ltr" className="truncate font-mono text-caption text-text">{m.fileName}</span>
                        <span dir="ltr" className="truncate font-mono text-caption text-text-muted">{facts(m)}</span>
                        {isImage(m) && !alt && <span className="text-caption text-warning">{t.noAlt}</span>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
          {selected ? (
            <MediaDetails
              key={selected.id}
              item={selected}
              canEdit={!!me.data?.canContribute}
              canDelete={!!me.data?.canPublish}
              onDirty={setDirty}
              onSaved={() => {
                setDirty(false);
                showToast(t.saved, "success");
                media.reload();
              }}
              onRemoved={() => {
                setDirty(false);
                setOpenId(null);
                media.reload();
              }}
            />
          ) : (
            <aside aria-label={t.details} className="hidden rounded-card border border-hairline bg-canvas p-space-8 lg:block">
              <p className="text-body text-text-muted">{t.pick}</p>
            </aside>
          )}
        </div>
      )}
    </div>
  );
}

type MediaDetailsProps = { item: MediaItem; canEdit: boolean; canDelete: boolean; onDirty: (dirty: boolean) => void; onSaved: () => void; onRemoved: () => void };

/** The open file: a larger preview and the descriptions people who can't see it hear. */
function MediaDetails({ item, canEdit, canDelete, onDirty, onSaved, onRemoved }: MediaDetailsProps) {
  const { c, lang } = useContentLang();
  const t = c.media;
  const { showToast } = useToast();
  const remove = useRemove();
  const panel = useRef<HTMLElement>(null);
  const [draft, setDraft] = useState({ altEn: item.altEn, altAr: item.altAr, credit: item.credit });
  const [saving, setSaving] = useState(false);
  const dirty = draft.altEn !== item.altEn || draft.altAr !== item.altAr || draft.credit !== item.credit;

  useEffect(() => onDirty(dirty), [dirty, onDirty]);
  // On a phone the panel sits above the files: bring it into view.
  useEffect(() => {
    // Braces matter: newer browsers return a promise here, which an effect may not.
    panel.current?.scrollIntoView({ block: "nearest" });
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      await updateMedia(item.id, draft);
      onSaved();
    } catch (e: unknown) {
      showToast(errorText(e, lang), "danger");
    } finally {
      setSaving(false);
    }
  };

  return (
    <aside ref={panel} aria-label={t.details} className="order-first flex flex-col gap-space-6 rounded-card border border-hairline bg-canvas p-space-8 lg:sticky lg:top-0 lg:order-none">
      <h2 className="text-h5 font-bold">{t.details}</h2>
      {isImage(item) && (
        // eslint-disable-next-line @next/next/no-img-element -- media from the content store, any host
        <img src={item.url} alt={draft.altEn || draft.altAr} className="max-h-56 w-full rounded-lg border border-hairline bg-surface-2 object-contain" />
      )}
      <p dir="ltr" className="break-all font-mono text-caption text-text-muted">{item.fileName}</p>
      <InputField label={t.altAr} value={draft.altAr} dir="rtl" readOnly={!canEdit} maxLength={300} onChange={(e) => setDraft({ ...draft, altAr: e.target.value })} />
      <InputField label={t.altEn} value={draft.altEn} dir="ltr" readOnly={!canEdit} maxLength={300} onChange={(e) => setDraft({ ...draft, altEn: e.target.value })} />
      <InputField label={t.credit} value={draft.credit} readOnly={!canEdit} maxLength={200} onChange={(e) => setDraft({ ...draft, credit: e.target.value })} />
      <div className="flex flex-wrap items-center justify-between gap-ctl-row">
        {canEdit && (
          <Button variant="primary" disabled={!dirty || saving} onClick={() => void save()}>
            {c.common.save}
          </Button>
        )}
        {canDelete && (
          <Button variant="danger" size="sm" icon={<Icon name="trash" size={18} />} onClick={() => void remove(() => deleteMedia(item.id), onRemoved)}>
            {c.common.remove}
          </Button>
        )}
      </div>
    </aside>
  );
}
