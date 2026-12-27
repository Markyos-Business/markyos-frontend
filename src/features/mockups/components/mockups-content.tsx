"use client";

import { demoTriesLeft } from "@/lib/data/demo";
import { useCallback, useMemo, useRef, useState } from "react";
import { AlertBanner, Badge, Button, EmptyState, FormGrid, Icon, InputField, PageHeader, SegmentedControl, TabPanel, Tabs, useTabIds, useToast } from "@/components/ui";
import { familyFiles } from "@/features/guideline-site";
import { useSession } from "@/contexts/AppContext";
import { useRequest } from "@/hooks/useRequest";
import { API_ENABLED } from "@/lib/api/client";
import { roleOn } from "@/lib/data/access";
import { triggerBlobDownload } from "@/lib/rasterize";
import type { Workspace } from "@/types";
import { getMockupAllowance, type Allowance } from "../api/scene.api";
import { mockupsCopy, type SceneKey } from "../copy";
import { brandColours, hasLogo, loadKit, logoFor } from "../utils/kit";
import { TEMPLATES, type MockupDetails, type MockupKey } from "../utils/templates";
import { MockupCanvas } from "./mockup-card";
import { SceneCard } from "./scene-card";

type Lang = "en" | "ar";
type Category = "print" | "social" | "signage";
type Filter = "all" | Category;

/** Where each template sits in the gallery's filters. */
const CATEGORY: Record<MockupKey, Category> = {
  "card-front": "print",
  "card-back": "print",
  letterhead: "print",
  post: "social",
  sign: "signage",
};

/** The AI scene painted around each template, shown in the side panel. */
const SCENE_FOR: Record<MockupKey, SceneKey> = {
  "card-front": "card",
  "card-back": "card",
  post: "post",
  sign: "sign",
  letterhead: "letterhead",
};

function defaults(ws: Workspace, lang: Lang): MockupDetails {
  const c = mockupsCopy(lang === "ar").defaults;
  const site = ws.clientAccess?.customDomain?.trim() || `${ws.slug.replace(/-\d+$/, "").replace(/-/g, "") || "brand"}.com`;
  return {
    person: c.person,
    role: c.role,
    phone: c.phone,
    email: `hello@${site}`,
    website: site,
    headline: (lang === "ar" ? ws.taglineAr || ws.tagline : ws.tagline || ws.taglineAr) || ws.name,
  };
}

/**
 * The mockup builder as a gallery (Stitch c20): the brand's identity on every
 * template, filtered by kind, with the chosen one large in a side panel to
 * edit its sample details, download it, or have Nabeeh paint a scene around
 * it. Drawn in the browser from the approved logo, colours and fonts; the
 * sample details are this page's only, never saved.
 */
export function MockupsContent({ ws, isAr }: { ws: Workspace; isAr: boolean }) {
  const c = mockupsCopy(isAr);
  const { showToast } = useToast();
  const tabIds = useTabIds();
  const [lang, setLang] = useState<Lang>(isAr ? "ar" : "en");
  const [filter, setFilter] = useState<Filter>("all");
  const [chosen, setChosen] = useState<MockupKey>("card-front");
  const [broken, setBroken] = useState(false);
  const onBroken = useCallback((b: boolean) => setBroken(b), []);
  const panelCanvas = useRef<HTMLCanvasElement>(null);
  const [edits, setEdits] = useState<Partial<Record<Lang, Partial<MockupDetails>>>>({});
  const details = useMemo(() => ({ ...defaults(ws, lang), ...edits[lang] }), [ws, lang, edits]);
  const set = (key: keyof MockupDetails) => (e: { target: { value: string } }) =>
    setEdits((all) => ({ ...all, [lang]: { ...all[lang], [key]: e.target.value } }));

  // Reload when anything the drawing reads from the brand changes.
  const slot = logoFor(ws, lang);
  const key = JSON.stringify([ws.id, lang, slot?.url, slot?.lightUrl, ws.colors, ws.typography, ws.tagline, ws.taglineAr]);
  const kit = useRequest(() => loadKit(ws, lang, familyFiles), key);
  // Scenes use the month's AI mockups, so only the people who decide on the brand make them.
  const role = roleOn(ws, useSession());
  const paints = API_ENABLED && (role === "owner" || role === "editor" || role === "studio");
  const [allowance, setAllowance] = useState<Allowance | null>(null);
  // What's left shows from the start, not only after the first scene (UX-D5).
  const before = useRequest(() => (paints ? getMockupAllowance(ws.id) : Promise.resolve(null)), `${ws.id}:${paints}`);
  const shown = allowance ?? before.data ?? null;
  const left =
    shown?.enforced && shown.limit !== null && shown.left !== null ? demoTriesLeft(shown, isAr) ?? c.sceneLeft(shown.left, shown.limit) : null;

  if (!hasLogo(ws)) {
    return (
      <EmptyState
        icon="id-badge"
        title={c.noLogoTitle}
        description={c.noLogoBody}
        action={<Button variant="primary" href={`/w/${ws.slug}/visual-identity`}>{c.addLogo}</Button>}
      />
    );
  }

  const count = (f: Filter) => TEMPLATES.filter((t) => f === "all" || CATEGORY[t.key] === f).length;
  const listed = TEMPLATES.filter((t) => filter === "all" || CATEGORY[t.key] === filter);
  const title = c.templates[chosen];
  const fileName = `${ws.slug}-${chosen}-${lang}.png`;

  function download() {
    try {
      panelCanvas.current?.toBlob((blob) => {
        if (!blob) return showToast(c.failed, "danger");
        triggerBlobDownload(blob, fileName);
        showToast(c.downloaded(title), "success");
      }, "image/png");
    } catch {
      // A logo served without CORS taints the canvas: it shows, but can't be saved.
      showToast(c.failed, "danger");
    }
  }

  return (
    <div className="flex flex-col gap-space-8 mk-large-cards mk-quiet-fields" data-mockups>
      <PageHeader
        title={c.title}
        description={c.description}
        actions={
          <SegmentedControl<Lang>
            label={c.language}
            value={lang}
            onChange={setLang}
            options={[
              { value: "ar", label: c.languages.ar },
              { value: "en", label: c.languages.en },
            ]}
          />
        }
      />

      <Tabs
        {...tabIds}
        variant="pill"
        label={c.gallery}
        tabs={(["all", "print", "social", "signage"] as Filter[]).map((f) => ({ key: f, label: `${c.filters[f]} (${count(f)})` }))}
        active={filter}
        onChange={(k) => setFilter(k as Filter)}
      />

      {kit.failure ? <AlertBanner tone="danger" message={c.failed} /> : null}
      {!kit.data && !kit.failure && <p className="text-body text-text-muted">{c.drawing}</p>}

      {kit.data && (
        <TabPanel id={tabIds.panelId} tabsId={tabIds.id} active={filter} tabIndex={-1} className="grid grid-cols-1 items-start gap-space-8 lg:grid-cols-12">
          <ul className="grid grid-cols-1 gap-space-6 sm:grid-cols-2 md:grid-cols-3 lg:col-span-7" aria-label={c.gallery}>
            {listed.map((t) => {
              const on = t.key === chosen;
              return (
                <li key={t.key}>
                  <button /* button-audit-ignore: a gallery card that picks the template, as on the assets folders */
                    type="button"
                    data-mockup={t.key}
                    aria-pressed={on}
                    onClick={() => setChosen(t.key)}
                    className={`flex w-full cursor-pointer flex-col gap-space-4 rounded-card border bg-surface-0 p-space-4 text-start transition-[border-color,outline-color] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${on ? "border-text outline outline-1 outline-text" : "border-hairline"}`}
                  >
                    <span className="grid h-28 place-items-center overflow-hidden rounded-control bg-surface-2 p-space-4">
                      <MockupCanvas kind={t.key} kit={kit.data!} details={details} label="" />
                    </span>
                    <span className="flex items-center justify-between gap-space-2 px-space-2">
                      <span className="min-w-0 truncate text-body font-semibold text-text">{c.templates[t.key]}</span>
                      <span className="text-caption text-text-muted">{c.filters[CATEGORY[t.key]]}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <aside
            className="flex flex-col gap-space-6 rounded-card border border-hairline bg-surface-0 p-space-8 lg:sticky lg:top-space-6 lg:col-span-5"
            aria-label={c.chosen(title)}
            data-mockup-panel={chosen}
          >
            <div className="flex flex-wrap items-start justify-between gap-ctl-row">
              <div className="flex flex-col">
                <span className="text-caption text-text-muted">{c.filters[CATEGORY[chosen]]}</span>
                <h2 className="text-h4 font-semibold text-text">{title}</h2>
              </div>
              <Badge tone="success">{c.applied}</Badge>
            </div>
            <div className="grid max-h-[420px] place-items-center overflow-hidden rounded-lg bg-surface-2 p-space-8">
              <MockupCanvas kind={chosen} kit={kit.data} details={details} label={title} canvasRef={panelCanvas} onBroken={onBroken} />
            </div>
            <div className="flex flex-col gap-space-2">
              <h3 className="text-body font-semibold text-text">{c.details}</h3>
              <p className="text-caption text-text-muted">{c.detailsHint}</p>
            </div>
            <FormGrid columns={2}>
              <InputField label={c.fields.person} dir="auto" value={details.person} onChange={set("person")} />
              <InputField label={c.fields.role} dir="auto" value={details.role} onChange={set("role")} />
              <InputField label={c.fields.phone} dir="ltr" value={details.phone} onChange={set("phone")} />
              <InputField label={c.fields.email} dir="ltr" value={details.email} onChange={set("email")} />
              <InputField label={c.fields.website} dir="ltr" value={details.website} onChange={set("website")} />
              <InputField label={c.fields.headline} dir="auto" value={details.headline} onChange={set("headline")} />
            </FormGrid>
            <Button variant="primary" block disabled={broken} icon={<Icon name="download" size={16} />} onClick={download}>
              {c.download}
            </Button>

            {paints && (
              <div className="flex flex-col gap-space-3 pt-space-6 shadow-rule-t" data-scenes>
                <div className="flex flex-col gap-space-1">
                  <h3 className="text-body font-semibold text-text">{c.scenesTitle}</h3>
                  <p className="text-caption text-text-muted">{c.scenesHint}</p>
                  {left && <p className="text-caption text-text-muted">{left}</p>}
                </div>
                <SceneCard
                  key={SCENE_FOR[chosen]}
                  bare
                  ws={ws}
                  scene={SCENE_FOR[chosen]}
                  title={c.scenes[SCENE_FOR[chosen]]}
                  kit={kit.data}
                  details={details}
                  primary={brandColours(ws).primary}
                  fileName={`${ws.slug}-${SCENE_FOR[chosen]}-scene-${lang}.png`}
                  lang={isAr ? "ar" : "en"}
                  labels={{ make: c.makeScene, again: c.makeAnother, making: c.making, download: c.download, made: c.sceneMade, downloaded: c.downloaded, cost: c.sceneCost, preview: c.scenePreview }}
                  onAllowance={setAllowance}
                />
                <p className="text-caption text-text-muted">{c.sceneNote}</p>
              </div>
            )}
          </aside>
        </TabPanel>
      )}
    </div>
  );
}
