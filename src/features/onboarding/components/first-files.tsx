"use client";

import { useState } from "react";
import { ActionsDropdown, Button, FileDropzone, Icon, UploadList, useToast, type UploadItem } from "@/components/ui";
import { useAppActions } from "@/contexts/AppContext";
import { useBrandPage } from "@/contexts/pageGuards";
import { useInterfaceLang } from "@/contexts/useInterfaceLang";
import { assetFromFile } from "@/features/visual-identity";
import { formatBytes } from "@/lib/utils";
import type { Asset, Workspace } from "@/types";
import { trackOnboarding } from "../api/onboarding.api";
import { pick } from "../copy";
import { FILES_COPY as c } from "../task-copy";
import { TaskCard, TaskHead, TaskShell } from "./task-shell";

const ACCEPT = ".svg,.png,.jpg,.jpeg,.webp,.pdf,.otf,.ttf,.woff,.woff2";
/** The server's own limit for a brand file. */
const MAX_BYTES = 25 * 1024 * 1024;
/** The newest ones: the library has the rest. */
const SHOWN = 8;

type Failed = UploadItem & { file: File };

/** /w/[slug]/first-files (Stitch a5f, F01): add the files a team asks for, then open or share them. */
export function FirstFiles({ slug }: { slug: string }) {
  const page = useBrandPage(slug);
  return page ? <Body key={page.workspace.id} ws={page.workspace} /> : null;
}

function Body({ ws }: { ws: Workspace }) {
  const { lang } = useInterfaceLang();
  const p = (text: { en: string; ar: string }) => pick(text, lang);
  const { addAsset } = useAppActions();
  const { showToast } = useToast();
  const [failed, setFailed] = useState<Failed[]>([]);
  const library = `/w/${ws.slug}/assets`;

  async function add(files: File[]) {
    for (const file of files) {
      try {
        addAsset(ws.id, await assetFromFile(file));
      } catch {
        const row: Failed = { id: `${file.name}-${file.lastModified}`, name: file.name, size: file.size, status: "failed", error: p(c.unreadable), file };
        setFailed((prev) => [row, ...prev.filter((f) => f.id !== row.id)]);
      }
    }
  }

  function retry(id: string) {
    const row = failed.find((f) => f.id === id);
    if (!row) return;
    setFailed((prev) => prev.filter((f) => f.id !== id));
    void add([row.file]);
  }

  function view(asset: Asset) {
    void trackOnboarding("file_opened", { type: asset.type }, ws.id);
    void openFile(asset.url);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${library}`);
      showToast(p(c.copied), "success");
    } catch {
      showToast(p(c.copyFailed), "danger");
    }
  }

  return (
    <TaskShell ws={ws} lang={lang} screen="files" width="medium">
      <TaskCard className="flex flex-col gap-space-9">
        <TaskHead
          title={p(c.title)}
          sub={p(c.sub)}
          side={
            <Button variant="primary" href={library}>
              {p(c.open)}
            </Button>
          }
        />
        <FileDropzone label={p(c.drop)} accept={ACCEPT} acceptLabel={p(c.types)} maxBytes={MAX_BYTES} onFiles={(files) => void add(files)} />
        <UploadList label={p(c.failed)} items={failed} onRetry={retry} onRemove={(id) => setFailed((prev) => prev.filter((f) => f.id !== id))} />
        <section className="flex flex-col gap-space-4" aria-labelledby="first-files-list">
          <h2 id="first-files-list" className="text-body font-semibold text-text">
            {p(c.uploaded(ws.assets.length))}
          </h2>
          {ws.assets.length === 0 ? (
            <p className="text-body text-text-muted">{p(c.none)}</p>
          ) : (
            <ul className="overflow-hidden rounded-frame border border-hairline">
              {ws.assets.slice(0, SHOWN).map((asset) => (
                <li key={asset.id} className="flex items-center gap-space-5 border-b border-hairline px-space-6 py-space-4 last:border-b-0" data-first-file>
                  <Icon name={asset.type === "font" ? "font" : asset.type === "pdf" || asset.type === "export" ? "file-alt" : "image"} size={16} className="shrink-0 text-text-muted" />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <bdi dir="auto" className="max-w-full self-start truncate text-body font-semibold text-text">{asset.fileName}</bdi>
                    <span className="text-caption text-success">
                      {p(c.kept)} · <bdi dir="ltr">{formatBytes(asset.sizeKB)}</bdi>
                    </span>
                  </span>
                  <ActionsDropdown
                    iconOnly
                    size="sm"
                    label={p(c.actions(asset.fileName))}
                    items={[
                      { label: p(c.view), icon: "eye", onSelect: () => view(asset) },
                      { label: p(c.copy), icon: "link", onSelect: () => void copyLink() },
                    ]}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      </TaskCard>
    </TaskShell>
  );
}

/**
 * Opens a file in its own tab. One that was just added is still a `data:`
 * address, which browsers refuse to open as a page, so it goes through a
 * temporary one.
 */
async function openFile(url: string) {
  // Opened before anything is awaited, so it counts as the person's click.
  const tab = window.open("", "_blank");
  if (!tab) return;
  tab.opener = null;
  if (!url.startsWith("data:")) {
    tab.location.href = url;
    return;
  }
  const blob = await (await fetch(url)).blob();
  tab.location.href = URL.createObjectURL(blob);
}
