"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppActions } from "@/contexts/AppContext";
import { FormDialog, InputField, useToast } from "@/components/ui";
import type { Lang } from "@/types";
import { customSectionKey } from "@/features/guideline-site";
import { strategySectionHref } from "../../constants";
import { strategyCopy } from "../../copy";

/** Longest name the server takes (apps/brands/strategy_sections.py). */
const NAME_MAX = 120;

/**
 * "Add section" (ticket 24 Dec 2026): name a section of the brand's own, then
 * write it. The name goes into the language being edited, like every other
 * Strategy field; the new section opens straight away.
 */
export function AddSectionDialog({ wsId, slug, lang, isAr, onClose }: { wsId: string; slug: string; lang: Lang; isAr: boolean; onClose: () => void }) {
  const c = strategyCopy(isAr).custom;
  const { addCustomSection } = useAppActions();
  const { showToast } = useToast();
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | undefined>();

  return (
    <FormDialog
      open
      title={c.addTitle}
      description={c.addDescription}
      submitLabel={c.create}
      onClose={onClose}
      onSubmit={() => {
        const title = name.trim();
        if (!title) {
          setError(c.nameRequired);
          return false;
        }
        const id = addCustomSection(wsId, lang === "ar" ? { title: "", titleAr: title, body: "" } : { title, body: "" });
        showToast(c.added, "success");
        router.push(strategySectionHref(slug, customSectionKey(id)));
      }}
    >
      <InputField
        label={c.name}
        placeholder={c.nameHint}
        value={name}
        maxLength={NAME_MAX}
        dir="auto"
        autoFocus
        error={error}
        onChange={(e) => {
          setName(e.target.value);
          setError(undefined);
        }}
      />
    </FormDialog>
  );
}
