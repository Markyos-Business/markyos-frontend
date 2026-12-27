"use client";

import { useState } from "react";
import { useApp } from "@/contexts/AppContext";
import { useBrandPage } from "@/contexts/pageGuards";
import { PAGE_SECTIONS } from "../../constants";
import { logoChoices } from "../../utils/logo-choices";
import { useFormEditor } from "../builder/use-form-editor";

/** /w/[slug]/forms/[formId]/edit: the question builder, and the client's own view of it. */
export function useFormBuilderPage(slug: string, formId: string) {
  const { state } = useApp();
  const page = useBrandPage(slug);
  const isAr = page?.isAr ?? false;
  // Held here, not in the view: the top bar says whether it's saved (Stitch b8).
  const editor = useFormEditor(formId, isAr);
  const [previewing, setPreviewing] = useState(false);
  if (!page) return null;
  const { workspace } = page;
  const sendHref = `/w/${workspace.slug}/forms/${formId}/send`;
  return {
    isAr,
    shell: { workspace, section: PAGE_SECTIONS.editor.en, arSection: PAGE_SECTIONS.editor.ar, width: "wide" as const },
    status: { saving: editor.saving, savedAt: editor.savedAt, error: editor.error, isAr },
    actions: { draft: editor.form?.status === "draft", previewing, onPreview: setPreviewing, sendHref, isAr },
    view: { editor, previewing, logos: logoChoices(workspace, isAr), studioName: state.session?.name ?? workspace.name, sendHref, isAr },
  };
}
