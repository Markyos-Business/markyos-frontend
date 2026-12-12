"use client";

import { useMemo, useState } from "react";
import { AlertBanner, Button, EmptyState, FormGrid, InputField, PageHeader, SegmentedControl, SurfaceCard } from "@/components/ui";
import { familyFiles } from "@/features/guideline-site";
import { useSession } from "@/contexts/AppContext";
import { useRequest } from "@/hooks/useRequest";
import { API_ENABLED } from "@/lib/api/client";
import { roleOn } from "@/lib/data/access";
import type { Workspace } from "@/types";
import { getMockupAllowance, type Allowance } from "../api/scene.api";
import { mockupsCopy, type SceneKey } from "../copy";
import { brandColours, hasLogo, loadKit, logoFor } from "../utils/kit";
import { TEMPLATES, type MockupDetails } from "../utils/templates";
import { MockupCard } from "./mockup-card";
import { SceneCard } from "./scene-card";

const SCENES: SceneKey[] = ["card", "sign", "post", "letterhead"];

type Lang = "en" | "ar";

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
 * The mockup builder (phase 1, templates): the brand's identity on a business
 * card, a shop sign, a social post and a letterhead, in English or Arabic,
 * each downloadable as a PNG. Drawn in the browser from the approved logo,
 * colours and fonts, so it uses no AI and none of the month's AI mockups.
 * The sample details are this page's only, never saved.
 */
export function MockupsContent({ ws, isAr }: { ws: Workspace; isAr: boolean }) {
  const c = mockupsCopy(isAr);
  const [lang, setLang] = useState<Lang>(isAr ? "ar" : "en");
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
    shown?.enforced && shown.limit !== null && shown.left !== null ? c.sceneLeft(shown.left, shown.limit) : null;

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

  return (
    <div className="flex flex-col gap-space-8" data-mockups>
      <PageHeader title={c.title} description={c.description} />

      <SurfaceCard className="flex flex-col gap-field-stack">
        <SegmentedControl<Lang>
          label={c.language}
          value={lang}
          onChange={setLang}
          options={[
            { value: "en", label: c.languages.en },
            { value: "ar", label: c.languages.ar },
          ]}
        />
        <div className="flex flex-col gap-space-2">
          <h3 className="text-h5 font-medium text-text">{c.details}</h3>
          <p className="text-caption text-text-muted">{c.detailsHint}</p>
        </div>
        <FormGrid columns={3}>
          <InputField label={c.fields.person} dir="auto" value={details.person} onChange={set("person")} />
          <InputField label={c.fields.role} dir="auto" value={details.role} onChange={set("role")} />
          <InputField label={c.fields.phone} dir="ltr" value={details.phone} onChange={set("phone")} />
          <InputField label={c.fields.email} dir="ltr" value={details.email} onChange={set("email")} />
          <InputField label={c.fields.website} dir="ltr" value={details.website} onChange={set("website")} />
          <InputField label={c.fields.headline} dir="auto" value={details.headline} onChange={set("headline")} />
        </FormGrid>
      </SurfaceCard>

      {kit.failure ? <AlertBanner tone="danger" message={c.failed} /> : null}
      {!kit.data && !kit.failure && <p className="text-body text-text-muted">{c.drawing}</p>}

      {kit.data && (
        <div className="grid grid-cols-1 gap-space-8 md:grid-cols-2">
          {TEMPLATES.map((t) => (
            <MockupCard
              key={t.key}
              kind={t.key}
              title={c.templates[t.key]}
              kit={kit.data!}
              details={details}
              fileName={`${ws.slug}-${t.key}-${lang}.png`}
              labels={{ download: c.download, downloaded: c.downloaded, failed: c.failed }}
              // Five templates: the letterhead, the tallest, gets the last row to itself (UX-D11).
              wide={t.key === "letterhead"}
            />
          ))}
        </div>
      )}

      {kit.data && paints && (
        <section className="flex flex-col gap-space-6" data-scenes>
          <div className="flex flex-col gap-space-2">
            <h2 className="text-h4 font-medium text-text">{c.scenesTitle}</h2>
            <p className="max-w-prose text-body text-text-muted">{c.scenesHint}</p>
            {left && <p className="text-caption text-text-muted">{left}</p>}
          </div>
          <div className="grid grid-cols-1 items-start gap-space-8 md:grid-cols-2">
            {SCENES.map((scene) => (
              <SceneCard
                key={scene}
                ws={ws}
                scene={scene}
                title={c.scenes[scene]}
                kit={kit.data!}
                details={details}
                primary={brandColours(ws).primary}
                fileName={`${ws.slug}-${scene}-scene-${lang}.png`}
                lang={isAr ? "ar" : "en"}
                labels={{ make: c.makeScene, again: c.makeAnother, making: c.making, download: c.download, made: c.sceneMade, downloaded: c.downloaded, cost: c.sceneCost, preview: c.scenePreview }}
                onAllowance={setAllowance}
              />
            ))}
          </div>
          <p className="text-caption text-text-muted">{c.sceneNote}</p>
        </section>
      )}
    </div>
  );
}
