"use client";

import { useEffect, useRef, useState } from "react";
import { SliderField } from "@/components/ui";
import { useAppActions } from "@/contexts/AppContext";
import type { ToneScale, Workspace } from "@/types";
import { strategyCopy } from "../../../copy";

const POLES = ["formal", "detailed"] as const satisfies (keyof ToneScale)[];
/** Until someone moves it, a slider rests in the middle and nothing is stored. */
const MIDDLE = 50;
/** One save, and one undo step, per move: not one per pixel. */
const SAVE_AFTER_MS = 400;

/** Where the voice sits between two poles (Stitch c7). Nabeeh reads it with the traits. */
export function ToneScaleCard({ ws, isAr }: { ws: Workspace; isAr: boolean }) {
  const c = strategyCopy(isAr).toneScale;
  const { setVoiceProfile } = useAppActions();
  const stored = ws.strategy.toneScale;
  const [moved, setMoved] = useState<ToneScale | null>(null);
  const pending = useRef<{ patch: ToneScale; save: (patch: ToneScale) => void } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function flush() {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    const waiting = pending.current;
    pending.current = null;
    if (waiting) waiting.save(waiting.patch);
  }
  // Leaving the page saves the last move.
  useEffect(() => () => flush(), []);

  function move(key: keyof ToneScale, value: number) {
    const patch = { ...stored, ...moved, [key]: value };
    setMoved(patch);
    pending.current = { patch, save: (next) => { setVoiceProfile(ws.id, { toneScale: next }); setMoved(null); } };
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(flush, SAVE_AFTER_MS);
  }

  return (
    <section aria-label={c.title} className="flex flex-col gap-space-4 rounded-card border border-hairline bg-canvas p-space-6" data-tone-scale>
      <h3 className="text-caption font-semibold text-text-muted">{c.title}</h3>
      <div className="grid grid-cols-1 gap-space-6 md:grid-cols-2">
        {POLES.map((key) => {
          const value = moved?.[key] ?? stored?.[key] ?? MIDDLE;
          return (
            <SliderField
              key={key}
              label={c.poles[key].join(isAr ? " إلى " : " to ")}
              ends={c.poles[key]}
              min={0}
              max={100}
              step={5}
              value={value}
              valueText={c.reads(c.poles[key], value)}
              onChange={(next) => move(key, next)}
            />
          );
        })}
      </div>
    </section>
  );
}
