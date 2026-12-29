"use client";

import { useMemo, useState } from "react";
import { AlertBanner, Button, Icon, SurfaceCard, useToast } from "@/components/ui";
import { errorText } from "@/lib/api/errorText";
import { triggerBlobDownload } from "@/lib/rasterize";
import { makeScene, type Allowance } from "../api/scene.api";
import type { SceneKey } from "../copy";
import { drawMockup, type MockupDetails, type MockupKey, type MockupKit } from "../utils/templates";

/** The flat mockup each scene is painted around. A shop sign is the card front's panel. */
export const SCENE_SOURCE: Record<SceneKey, MockupKey> = {
  card: "card-front",
  sign: "card-front",
  post: "post",
  letterhead: "letterhead",
};

/** The mockup drawn off-screen, as a PNG data URL for the server. */
function source(scene: SceneKey, kit: MockupKit, details: MockupDetails) {
  const canvas = document.createElement("canvas");
  drawMockup(canvas, SCENE_SOURCE[scene], kit, details);
  return canvas.toDataURL("image/png");
}

async function toBlob(dataUrl: string) {
  return (await fetch(dataUrl)).blob();
}

/**
 * One AI scene: a button that sends this brand's mockup to the server and
 * shows the photo painted around it. The picture lives only on this page.
 */
export function SceneCard({
  ws,
  scene,
  title,
  kit,
  details,
  primary,
  fileName,
  lang,
  labels,
  onAllowance,
  bare = false,
}: {
  ws: { id: string };
  scene: SceneKey;
  title: string;
  kit: MockupKit;
  details: MockupDetails;
  primary: string;
  fileName: string;
  lang: "en" | "ar";
  labels: { make: string; again: string; making: string; download: string; made: string; downloaded: (name: string) => string; cost: string; preview: string };
  onAllowance: (a: Allowance) => void;
  /** Inside another panel: no card of its own, the title as a small heading. */
  bare?: boolean;
}) {
  const Frame = bare ? "section" : SurfaceCard;
  const { showToast } = useToast();
  const [busy, setBusy] = useState(false);
  const [image, setImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Before the first scene, the flat mockup it will be painted around: the card
  // says what it will make instead of standing empty (UX-D5).
  const flat = useMemo(() => (image ? null : source(scene, kit, details)), [image, scene, kit, details]);

  async function make() {
    setBusy(true);
    setError(null);
    try {
      const result = await makeScene(ws.id, { scene, image: source(scene, kit, details), primary });
      setImage(result.image);
      onAllowance(result.allowance);
      showToast(labels.made, "success");
    } catch (err) {
      setError(errorText(err, lang));
    } finally {
      setBusy(false);
    }
  }

  async function download() {
    if (!image) return;
    triggerBlobDownload(await toBlob(image), fileName);
    showToast(labels.downloaded(title), "success");
  }

  return (
    <Frame className="flex flex-col gap-space-5" data-scene={scene}>
      <h3 className={bare ? "text-body font-semibold text-text" : "text-h5 font-bold text-text"}>{title}</h3>
      {image ? (
        <div className="overflow-hidden rounded-card bg-surface-sunken">
          {/* A data URL made on this page: next/image has nothing to optimise. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt={title} className="block h-auto w-full" />
        </div>
      ) : (
        flat && (
          <figure className="flex flex-col gap-space-3" data-scene-preview>
            <div className="overflow-hidden rounded-card bg-surface-sunken p-space-5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={flat} alt="" className="mx-auto block max-h-48 w-auto" />
            </div>
            <figcaption className="text-caption text-text-muted">{labels.preview}</figcaption>
          </figure>
        )
      )}
      {error && <AlertBanner tone="danger" message={error} />}
      <div className="flex flex-wrap items-center gap-ctl-row">
        <Button variant={image ? "secondary" : "primary"} size="sm" loading={busy} loadingText={labels.making} icon={<Icon name="robot" size={16} />} onClick={() => void make()}>
          {image ? labels.again : labels.make}
        </Button>
        {image && (
          <Button variant="secondary" size="sm" disabled={busy} icon={<Icon name="download" size={16} />} onClick={() => void download()}>
            {labels.download}
          </Button>
        )}
        <span className="text-caption text-text-muted" data-scene-cost>{labels.cost}</span>
      </div>
    </Frame>
  );
}
