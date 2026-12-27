"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Badge } from "@/components/ui";
import { useInterfaceLang } from "@/contexts/useInterfaceLang";
import { useBrandPage } from "@/contexts/pageGuards";
import { brandFontStacks } from "@/features/guideline-site";
import { trackOnboarding } from "../api/onboarding.api";
import { pick } from "../copy";
import { useFirstIdentity } from "../hooks/use-first-identity";
import { useOnboarding } from "../hooks/use-onboarding";
import { TASK_COPY } from "../task-copy";
import { IdentityEditor } from "./identity-editor";
import { IdentityPreview } from "./identity-preview";
import { IdentitySaved } from "./identity-saved";
import { TaskShell } from "./task-shell";

type Stage = "add" | "preview" | "saved";

/** /w/[slug]/first-identity (Stitch a5e): add a logo, colours or a font, look at the draft, then what's next. */
export function FirstIdentity({ slug }: { slug: string }) {
  const page = useBrandPage(slug);
  return page ? <Body key={page.workspace.id} ws={page.workspace} /> : null;
}

function Body({ ws }: { ws: NonNullable<ReturnType<typeof useBrandPage>>["workspace"] }) {
  const { lang } = useInterfaceLang();
  const { onboarding } = useOnboarding();
  const edit = useFirstIdentity(ws, lang);
  const asked = useSearchParams().get("step") === "preview";
  // A link to the draft opens on it, once there is one.
  const [stage, setStage] = useState<Stage>(asked && edit.started ? "preview" : "add");

  function keep() {
    void trackOnboarding("identity_previewed", {}, ws.id);
    setStage("saved");
  }

  return (
    <TaskShell ws={ws} lang={lang} screen="identity" stage={stage} width={stage === "saved" ? "narrow" : "wide"} badge={<Badge>{pick(TASK_COPY.privateDraft, lang)}</Badge>}>
      {/* The brand's uploaded fonts, for the previews below. */}
      <style>{brandFontStacks(ws).css}</style>
      {stage === "add" && <IdentityEditor ws={ws} lang={lang} edit={edit} onPreview={() => setStage("preview")} />}
      {stage === "preview" && <IdentityPreview ws={ws} lang={lang} onEdit={() => setStage("add")} onSave={keep} />}
      {stage === "saved" && <IdentitySaved ws={ws} lang={lang} handover={onboarding?.active === true && onboarding.goal === "handoff"} />}
    </TaskShell>
  );
}
