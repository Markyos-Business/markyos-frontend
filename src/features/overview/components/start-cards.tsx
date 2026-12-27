"use client";

import { Button } from "@/components/ui";
import type { OverviewCopy } from "../copy";

const HREF = { library: "first-files", guide: "first-identity", voice: "voice-setup", answers: "discovery" } as const;

/** A brand with nothing in it yet: each part says how it starts, and opens its first step (Stitch a5c). */
export function StartCards({ slug, copy, discovery }: { slug: string; copy: OverviewCopy; /** Questionnaires are a builder's tool. */ discovery: boolean }) {
  const parts = (["guide", "library", "voice", "answers"] as const).filter((key) => key !== "answers" || discovery);
  return (
    <section aria-labelledby="overview-start" className="flex flex-col gap-space-4" data-overview-start>
      <h2 id="overview-start" className="text-h5 font-bold text-text">{copy.start.title}</h2>
      <ul className={`grid grid-cols-1 gap-space-6 sm:grid-cols-2 ${discovery ? "xl:grid-cols-4" : "lg:grid-cols-3"}`}>
        {parts.map((key) => (
          <li key={key} className="flex flex-col gap-space-6 rounded-card border border-hairline bg-surface-0 p-space-6">
            <div className="flex flex-1 flex-col gap-space-1">
              <span className="text-caption text-text-muted">{copy.start[key].label}</span>
              <span className="text-body font-semibold text-text">{copy.start[key].line}</span>
            </div>
            <Button variant="secondary" block href={`/w/${slug}/${HREF[key]}`}>
              {copy.start[key].action}
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
