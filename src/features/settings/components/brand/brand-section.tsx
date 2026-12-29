"use client";

import { Section } from "@/components/ui";
import type { Workspace } from "@/types";
import { BrandDetails } from "./brand-details";

/** The brand's name, details, taglines and opening text in one card (Stitch c26). */
export function BrandSection({ ws, isAr }: { ws: Workspace; isAr: boolean }) {
  return (
    <Section title={isAr ? "بيانات العلامة التجارية" : "Brand details"}>
      <BrandDetails ws={ws} isAr={isAr} />
    </Section>
  );
}
