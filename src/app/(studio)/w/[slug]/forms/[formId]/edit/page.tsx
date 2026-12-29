"use client";

import { useParams } from "next/navigation";
import { PageShell } from "@/features/shell";
import { BuilderActions, BuilderView, NeedsServer, SaveStatus, useFormBuilderPage } from "@/features/discovery";

export default function FormBuilderPage() {
  const { slug, formId } = useParams<{ slug: string; formId: string }>();
  const page = useFormBuilderPage(slug, formId);
  if (!page) return null;
  return (
    <PageShell {...page.shell} help="brand.questionEditor" status={<SaveStatus {...page.status} />} right={<BuilderActions {...page.actions} />} offline={<NeedsServer isAr={page.isAr} />}>
      <BuilderView {...page.view} />
    </PageShell>
  );
}
