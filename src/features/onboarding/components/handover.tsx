"use client";

import { Badge, Button, CopyButton, useDialog, useToast } from "@/components/ui";
import { useAppActions, useSession } from "@/contexts/AppContext";
import { useBrandPage } from "@/contexts/pageGuards";
import { useInterfaceLang } from "@/contexts/useInterfaceLang";
import { roleOn } from "@/lib/data/access";
import { publishedGuidelineHref } from "@/lib/data/brandNavigation";
import type { Lang, Workspace } from "@/types";
import { trackOnboarding } from "../api/onboarding.api";
import { pick } from "../copy";
import { HANDOVER_COPY as c, TASK_COPY } from "../task-copy";
import { handoverItems, type HandoverItem } from "../utils/handover";
import { TaskCard, TaskHead, TaskShell } from "./task-shell";

const HREF = { identity: "first-identity", files: "first-files", voice: "voice-setup" } as const;

function lineOf(item: HandoverItem) {
  if (item.key === "identity") return item.ready ? c.identityLine(item.logos, item.colors) : c.identityNone;
  if (item.key === "files") return item.ready ? c.filesLine(item.files) : c.filesNone;
  return item.ready ? c.voiceLine(item.traits) : c.voiceNone;
}

/** The summary as plain text, to paste into an email or a chat. */
export function handoverText(ws: Workspace, lang: Lang, origin: string) {
  const site = publishedGuidelineHref(ws);
  return [
    pick(c.textTitle(ws.name), lang),
    "",
    ...handoverItems(ws).map((item) => `${item.ready ? "✓" : "–"} ${pick(c[item.key], lang)}: ${pick(lineOf(item), lang)}`),
    ...(site ? ["", `${pick(c.guideLink, lang)}: ${origin}${site}`] : []),
  ].join("\n");
}

/** /w/[slug]/handover (Stitch a5d, T01): what the client will receive, and a summary to send them. */
export function Handover({ slug }: { slug: string }) {
  const page = useBrandPage(slug);
  return page ? <Body key={page.workspace.id} ws={page.workspace} /> : null;
}

function Body({ ws }: { ws: Workspace }) {
  const { lang } = useInterfaceLang();
  const p = (text: { en: string; ar: string }) => pick(text, lang);
  const session = useSession();
  const { setHandoff } = useAppActions();
  const { confirm } = useDialog();
  const { showToast } = useToast();
  const items = handoverItems(ws);
  const ready = items.some((i) => i.ready);
  const owner = roleOn(ws, session) === "owner";

  async function handOver() {
    const ok = await confirm({ title: p(c.confirmTitle), body: p(c.confirmBody), confirmLabel: p(c.confirmLabel), isAr: lang === "ar" });
    if (!ok) return;
    setHandoff(ws.id, session?.name || session?.email || "");
    showToast(p(c.done), "success");
  }

  return (
    <TaskShell ws={ws} lang={lang} screen="handover" width="medium">
      <TaskCard className="flex flex-col gap-space-9">
        <div className="flex flex-col items-start gap-space-5">
          <div className="flex flex-wrap gap-space-3">
            <Badge tone={ready ? "success" : "neutral"}>{p(ready ? c.summaryReady : c.summaryEmpty)}</Badge>
            <Badge tone="info">{p(c.noTransfer)}</Badge>
          </div>
          <TaskHead title={p(c.title)} sub={p(c.project(ws.name))} />
        </div>
        <ul className="grid grid-cols-1 gap-space-6 sm:grid-cols-3">
          {items.map((item) => (
            <li key={item.key} className="flex flex-col items-start gap-space-4 rounded-card border border-hairline bg-surface-1 p-space-6" data-handover={item.key}>
              <span className="flex w-full items-center justify-between gap-space-4">
                <span className="text-body font-semibold text-text">{p(c[item.key])}</span>
                <Badge tone={item.ready ? "success" : "danger"}>{p(item.ready ? c.ready : c.missing)}</Badge>
              </span>
              <span className="flex-1 text-caption text-text-muted">{p(lineOf(item))}</span>
              <Button variant="secondary" size="sm" href={`/w/${ws.slug}/${HREF[item.key]}`}>
                {p(item.ready ? TASK_COPY.edit : c.add)}
              </Button>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center justify-between gap-ctl-row">
          <Button variant="secondary" href={`/w/${ws.slug}/overview`}>
            {p(c.back)}
          </Button>
          <div className="flex flex-wrap items-center gap-ctl-row">
            {ws.handoff ? (
              <Badge tone="success">{p(c.handedOver)}</Badge>
            ) : (
              owner &&
              !ws.isDemo && (
                <Button variant="secondary" disabled={!ready} onClick={() => void handOver()}>
                  {p(c.handOver)}
                </Button>
              )
            )}
            <CopyButton
              variant="primary"
              disabled={!ready}
              text={handoverText(ws, lang, typeof window === "undefined" ? "" : window.location.origin)}
              label={p(c.copy)}
              copiedMessage={p(c.copied)}
              failedMessage={p(c.copyFailed)}
              onCopied={() => void trackOnboarding("handover_copied", {}, ws.id)}
            />
          </div>
        </div>
      </TaskCard>
    </TaskShell>
  );
}
