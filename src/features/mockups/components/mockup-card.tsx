"use client";

import { useEffect, useRef, useState } from "react";
import { Button, Icon, SurfaceCard, useToast } from "@/components/ui";
import { triggerBlobDownload } from "@/lib/rasterize";
import { drawMockup, TEMPLATES, type MockupDetails, type MockupKey, type MockupKit } from "../utils/templates";

/**
 * One mockup: drawn at full print size onto a canvas that the card shows
 * scaled down, so the preview is the file. Downloading saves that canvas.
 */
export function MockupCard({
  kind,
  title,
  kit,
  details,
  fileName,
  labels,
  wide = false,
}: {
  kind: MockupKey;
  title: string;
  kit: MockupKit;
  details: MockupDetails;
  fileName: string;
  labels: { download: string; downloaded: (name: string) => string; failed: string };
  /** Takes the grid's whole row; a tall page keeps a readable width inside it. */
  wide?: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { showToast } = useToast();
  const [broken, setBroken] = useState(false);
  const size = TEMPLATES.find((t) => t.key === kind)!;

  useEffect(() => {
    if (!canvas.current) return;
    try {
      drawMockup(canvas.current, kind, kit, details);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- the drawing is the effect; this reports it
      setBroken(false);
    } catch {
      setBroken(true);
    }
  }, [kind, kit, details]);

  function download() {
    try {
      canvas.current?.toBlob((blob) => {
        if (!blob) return showToast(labels.failed, "danger");
        triggerBlobDownload(blob, fileName);
        showToast(labels.downloaded(title), "success");
      }, "image/png");
    } catch {
      // A logo served without CORS taints the canvas: it shows, but can't be saved.
      showToast(labels.failed, "danger");
    }
  }

  return (
    <SurfaceCard className={`flex flex-col gap-space-5 ${wide ? "md:col-span-2" : ""}`} data-mockup={kind}>
      <h3 className="text-h5 font-medium text-text">{title}</h3>
      <div className={`overflow-hidden rounded-card bg-surface-sunken ${wide ? "md:mx-auto md:w-1/2" : ""}`}>
        <canvas
          ref={canvas}
          width={size.width}
          height={size.height}
          role="img"
          aria-label={title}
          className="block h-auto w-full"
        />
      </div>
      <div>
        <Button variant="secondary" size="sm" disabled={broken} icon={<Icon name="download" size={16} />} onClick={download}>
          {labels.download}
        </Button>
      </div>
    </SurfaceCard>
  );
}
