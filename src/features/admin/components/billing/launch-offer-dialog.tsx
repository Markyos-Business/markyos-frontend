"use client";

import { useState } from "react";
import { DatePicker, FormDialog, TextareaField, formatDayMonth } from "@/components/ui";
import type { LaunchOfferState } from "../../hooks/billing/use-launch-offer";
import { useAdminLaunchLang } from "../../hooks/shared/use-admin-lang";
import { REASON_MAX } from "../../utils/billing";

type Lang = "en" | "ar";

/** "6 Mar 2027" for a UTC day the server sent as YYYY-MM-DD, never shifted by the reader's timezone. */
export function utcDay(iso: string, lang: Lang): string {
  const [y, m, d] = iso.split("-").map(Number);
  return formatDayMonth(new Date(y, m - 1, d), lang, true);
}

/** Today in UTC, as YYYY-MM-DD: the earliest day either picker offers. */
const todayUtc = () => new Date().toISOString().slice(0, 10);

/** Two years from today, UTC: the furthest last day the server accepts. */
const latestUtc = () => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + 729);
  return d.toISOString().slice(0, 10);
};

type Errors = { lastDay?: string; firstDay?: string; note?: string };

/**
 * The offer's days and the reason for changing them. Checked here for the
 * obvious mistakes; the server checks again and has the last word.
 */
export function LaunchOfferDialog({ state }: { state: LaunchOfferState }) {
  const offer = state.offer;
  // Mounted only while open, so its fields start from the offer each time.
  if (!state.editing || !offer) return null;
  return <DatesForm state={state} />;
}

function DatesForm({ state }: { state: LaunchOfferState }) {
  const { l, lang } = useAdminLaunchLang();
  const offer = state.offer;
  const running = offer?.status === "live" || offer?.status === "scheduled";
  const [firstDay, setFirstDay] = useState<string | null>(running && offer?.status === "scheduled" ? offer.firstDay : null);
  const [lastDay, setLastDay] = useState<string | null>(running ? (offer?.lastDay ?? null) : null);
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [min] = useState(todayUtc);
  const [max] = useState(latestUtc);
  const e = l.dialog.errors;

  const close = () => state.setEditing(false);

  return (
    <FormDialog
      open
      title={l.dialog.title}
      description={l.utcNote}
      submitLabel={l.dialog.submit}
      errorMessage={l.failed.save[lang]}
      onClose={close}
      onSubmit={async () => {
        const found: Errors = {};
        if (!lastDay) found.lastDay = e.lastDayRequired;
        if (firstDay && lastDay && firstDay > lastDay) found.firstDay = e.firstAfterLast;
        if (!note.trim()) found.note = e.noteRequired;
        setErrors(found);
        if (Object.keys(found).length || !lastDay) return false;
        const failed = await state.save({ firstDay, lastDay, note });
        if (typeof failed === "string") return failed;
      }}
    >
      <DatePicker
        label={l.dialog.firstDay}
        value={firstDay}
        onChange={(value) => {
          setFirstDay(value);
          setErrors((prev) => ({ ...prev, firstDay: undefined }));
        }}
        min={min}
        max={max}
        hint={l.dialog.firstDayHint}
        error={errors.firstDay}
      />
      <DatePicker
        label={l.dialog.lastDay}
        required
        value={lastDay}
        onChange={(value) => {
          setLastDay(value);
          setErrors((prev) => ({ ...prev, lastDay: undefined }));
        }}
        min={min}
        max={max}
        hint={l.dialog.lastDayHint}
        error={errors.lastDay}
      />
      <TextareaField
        label={l.dialog.note}
        required
        hint={l.dialog.noteHint}
        value={note}
        onChange={(event) => {
          setNote(event.target.value);
          setErrors((prev) => ({ ...prev, note: undefined }));
        }}
        maxLength={REASON_MAX}
        showCount
        rows={3}
        autoGrow
        maxRows={6}
        resizable={false}
        error={errors.note}
      />
    </FormDialog>
  );
}
