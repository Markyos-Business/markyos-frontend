"use client";

import { PageContainer, StudioHeader } from "@/features/shell";
import { AccountMenu } from "@/features/account";
import { NeedsServer, NewFormView, useStudioNewFormPage } from "@/features/discovery";

/** A new questionnaire, under the same header as the list it joins. */
export default function StudioNewFormPage() {
  const page = useStudioNewFormPage();
  if (!page) return null;
  return (
    <div dir={page.isAr ? "rtl" : "ltr"} className="flex h-screen flex-col bg-surface-0">
      <StudioHeader isAr={page.isAr} end={<AccountMenu isAr={page.isAr} />} />
      <PageContainer spaced width="narrow" offline={<NeedsServer isAr={page.isAr} />}>
        <NewFormView {...page.view} />
      </PageContainer>
    </div>
  );
}
