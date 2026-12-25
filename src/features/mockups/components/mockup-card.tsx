"use client";

import { useEffect, useRef, type RefObject } from "react";
import { drawMockup, TEMPLATES, type MockupDetails, type MockupKey, type MockupKit } from "../utils/templates";

/**
 * One mockup drawn at full print size onto a canvas shown scaled down, so the
 * preview is the file. The gallery card and the side panel both use it; the
 * panel passes `canvasRef` to save what it shows.
 */
export function MockupCanvas({
  kind,
  kit,
  details,
  label,
  canvasRef,
  onBroken,
}: {
  kind: MockupKey;
  kit: MockupKit;
  details: MockupDetails;
  /** The image's name; empty when the card around it already names it. */
  label: string;
  canvasRef?: RefObject<HTMLCanvasElement | null>;
  onBroken?: (broken: boolean) => void;
}) {
  const own = useRef<HTMLCanvasElement>(null);
  const canvas = canvasRef ?? own;
  const size = TEMPLATES.find((t) => t.key === kind)!;

  useEffect(() => {
    if (!canvas.current) return;
    try {
      drawMockup(canvas.current, kind, kit, details);
      onBroken?.(false);
    } catch {
      onBroken?.(true);
    }
  }, [canvas, kind, kit, details, onBroken]);

  return (
    <canvas
      ref={canvas}
      width={size.width}
      height={size.height}
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className="block h-auto max-h-full w-auto max-w-full"
    />
  );
}
