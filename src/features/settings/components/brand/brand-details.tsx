"use client";

import { useState } from "react";
import { useAppActions } from "@/contexts/AppContext";
import { InputField, RichTextField, SelectField, useToast } from "@/components/ui";
import { useAccountCopy } from "@/contexts/useAccountCopy";
import type { Workspace } from "@/types";
import { settingsCopy } from "../../copy";

type DetailKey = "industry" | "tagline" | "taglineAr" | "foundedYear";

/**
 * The brand's details and the guideline's overview text (moved from the
 * Overview page, 22 Nov 2026). Each detail saves on blur or Enter, like the
 * brand name above; Escape puts the saved value back.
 */
export function BrandDetails({ ws, isAr }: { ws: Workspace; isAr: boolean }) {
  const c = settingsCopy(isAr).details;
  const copy = useAccountCopy(isAr);
  const { setOverview, setPrimaryLocale } = useAppActions();
  const { showToast } = useToast();
  return (
    <div className="flex flex-col gap-space-6">
      <div className="grid grid-cols-1 gap-space-6 sm:grid-cols-2 lg:grid-cols-4">
        <NameInput ws={ws} isAr={isAr} />
        <DetailInput ws={ws} field="industry" label={c.industry} placeholder={c.industryHint} />
        <DetailInput ws={ws} field="foundedYear" label={c.founded} placeholder={c.foundedHint} dir="ltr" />
        {/* The language the client's site opens in, an owner-level decision about
            the deliverable; the language you read the app in is your own setting. */}
        <SelectField
          label={c.language}
          value={ws.primaryLocale}
          options={[{ value: "ar", label: c.languages.ar }, { value: "en", label: c.languages.en }]}
          onChange={(lang) => {
            if (lang === ws.primaryLocale) return;
            setPrimaryLocale(ws.id, lang as Workspace["primaryLocale"]);
            showToast(lang === "ar" ? copy.brandLanguageArabic : copy.brandLanguageEnglish);
          }}
        />
      </div>
      <div className="grid grid-cols-1 gap-space-6 sm:grid-cols-2">
        {/* An empty tagline whose other language is written says what the guideline shows instead. */}
        <DetailInput ws={ws} field="taglineAr" label={c.taglineAr} placeholder={c.taglineArHint} dir="rtl"
          hint={!ws.taglineAr?.trim() && ws.tagline?.trim() ? c.taglineMissingAr : undefined} />
        <DetailInput ws={ws} field="tagline" label={c.tagline} placeholder={c.taglineHint} dir="ltr"
          hint={!ws.tagline?.trim() && ws.taglineAr?.trim() ? c.taglineMissingEn : undefined} />
      </div>
      <RichTextField
        label={c.overview}
        info={c.overviewInfo}
        value={ws.overviewHtml}
        onChange={(html) => setOverview(ws.id, html)}
        placeholder={c.overviewHint}
        minHeight={72}
      />
    </div>
  );
}

/**
 * Renaming the brand.
 *
 * Saved on blur or Enter rather than per keystroke: every edit bumps the
 * workspace and marks the guideline as having unpublished changes.
 *
 * The slug deliberately does not follow. It is the client-facing URL and may
 * already be in a proposal, so a typo fix must not silently break a link
 * someone has already shared; the (i) beside the label says so.
 */
function NameInput({ ws, isAr }: { ws: Workspace; isAr: boolean }) {
  const t = (en: string, ar: string) => (isAr ? ar : en);
  const { renameWorkspace } = useAppActions();
  const { showToast } = useToast();
  const [draft, setDraft] = useState(ws.name);

  function commit() {
    const next = draft.trim();
    if (!next) {
      setDraft(ws.name);
      return;
    }
    if (next === ws.name) return;
    renameWorkspace(ws.id, next);
    showToast(isAr ? `أُعيدت التسمية إلى ${next}. رابط الدليل المشترك لم يتغير.` : `Renamed to ${next}. The shared guideline link is unchanged.`, "success");
  }

  return (
    <InputField
      label={t("Brand name", "اسم العلامة")}
      info={t(
        `Shown across the app and on the published guideline. Its shared link stays \u2066/v/${ws.slug}\u2069, so renaming never breaks a link you've already shared.`,
        `يظهر في التطبيق وفي موقع الدليل المنشور. يبقى الرابط المشترك \u2066/v/${ws.slug}\u2069، فإعادة التسمية لا تكسر أي رابط شاركته من قبل.`,
      )}
      value={draft}
      dir="auto"
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
        if (e.key === "Escape") setDraft(ws.name);
      }}
      placeholder={t("e.g. Nadeen Studio", "مثل: استوديو نادين")}
    />
  );
}

function DetailInput({ ws, field, label, placeholder, dir = "auto", hint }: { ws: Workspace; field: DetailKey; label: string; placeholder: string; dir?: "auto" | "ltr" | "rtl"; hint?: string }) {
  const { setBrandDetails } = useAppActions();
  const saved = ws[field] ?? "";
  const [draft, setDraft] = useState(saved);
  return (
    <InputField
      label={label}
      value={draft}
      dir={dir}
      placeholder={placeholder}
      hint={hint}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => {
        const next = draft.trim();
        if (next !== saved) setBrandDetails(ws.id, { [field]: next });
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
        if (e.key === "Escape") setDraft(saved);
      }}
    />
  );
}
