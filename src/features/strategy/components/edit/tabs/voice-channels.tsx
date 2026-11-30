"use client";

import { useState } from "react";
import { useAppActions } from "@/contexts/AppContext";
import { ActionsDropdown, Button, Icon, InputField, Section, SegmentedToggle, SelectInput, useDialog } from "@/components/ui";
import { uid } from "@/lib/utils";
import type { VoiceChannel, VoiceRegister, Workspace } from "@/types";
import { strategyCopy } from "../../../copy";

const REGISTERS: VoiceRegister[] = [
  "msa_formal",
  "msa_plain",
  "gulf",
  "saudi",
  "egyptian",
  "levantine",
  "english_formal",
  "english_plain",
];

/**
 * The voice per channel (Brand Brain plan, 4.10): a row per channel — its
 * name in the language being read, the register the brand writes in there,
 * and a one-line note — plus the digits the brand writes in Arabic. Fields
 * save when they lose focus; removing a channel is in the row's ⋯ menu and
 * asks first, as key terms do.
 */
export function VoiceChannelsSection({ ws, isAr }: { ws: Workspace; isAr: boolean }) {
  const c = strategyCopy(isAr).voice;
  const { setVoiceProfile } = useAppActions();
  const { confirm } = useDialog();
  const channels = ws.strategy.voiceChannels ?? [];
  const nameOf = (ch: VoiceChannel) => (isAr ? ch.channelAr || ch.channel : ch.channel || ch.channelAr) || c.unnamed;

  const update = (id: string, patch: Partial<VoiceChannel>) =>
    setVoiceProfile(ws.id, { voiceChannels: channels.map((ch) => (ch.id === id ? { ...ch, ...patch } : ch)) });

  async function remove(ch: VoiceChannel) {
    const ok = await confirm({ title: c.removeTitle(nameOf(ch)), body: c.removeBody, confirmLabel: c.remove, tone: "danger" });
    if (ok) setVoiceProfile(ws.id, { voiceChannels: channels.filter((x) => x.id !== ch.id) });
  }

  return (
    <Section title={c.channelsTitle} icon="share-alt">
      <p className="text-body text-text-muted">{c.channelsHint}</p>
      {channels.length === 0 ? (
        <p className="text-body text-text-faint">{c.noChannels}</p>
      ) : (
        <div role="table" aria-label={c.channelsTitle} className="flex flex-col gap-space-2">
          <div role="row" className="hidden grid-cols-[1fr_1fr_2fr_auto] gap-ctl-row px-space-2 text-caption text-text-muted md:grid">
            <span role="columnheader">{c.channel}</span>
            <span role="columnheader">{c.register}</span>
            <span role="columnheader">{c.note}</span>
            <span role="columnheader" className="w-ctl-sm" />
          </div>
          {channels.map((ch) => (
            <div role="row" key={ch.id} className="grid grid-cols-1 items-center gap-ctl-row md:grid-cols-[1fr_1fr_2fr_auto]">
              <CommitInput
                value={isAr ? ch.channelAr ?? "" : ch.channel}
                label={c.channel}
                placeholder={c.channelHint}
                onCommit={(v) => update(ch.id, isAr ? { channelAr: v } : { channel: v })}
              />
              <span role="cell" className="min-w-0">
                <SelectInput
                  size="sm"
                  aria-label={c.register}
                  value={ch.register}
                  onChange={(value) => update(ch.id, { register: value as VoiceRegister })}
                  options={REGISTERS.map((r) => ({ value: r, label: c.registers[r] }))}
                />
              </span>
              <CommitInput
                value={isAr ? ch.noteAr ?? "" : ch.note}
                label={c.note}
                placeholder={c.noteHint}
                onCommit={(v) => update(ch.id, isAr ? { noteAr: v } : { note: v })}
              />
              <span role="cell">
                <ActionsDropdown
                  iconOnly
                  size="sm"
                  label={c.channelActions(nameOf(ch))}
                  items={[{ label: c.remove, icon: "trash", tone: "danger", onSelect: () => void remove(ch) }]}
                />
              </span>
            </div>
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-ctl-row">
        <Button
          variant="ghost"
          size="sm"
          icon={<Icon name="plus" size={16} />}
          onClick={() =>
            setVoiceProfile(ws.id, {
              voiceChannels: [...channels, { id: uid(), channel: "", register: isAr ? "msa_plain" : "english_plain", note: "" }],
            })
          }
        >
          {c.addChannel}
        </Button>
        <SegmentedToggle
          label={c.digits}
          off={{ label: c.western }}
          on={{ label: c.arabicIndic }}
          value={ws.strategy.digits === "arabic_indic"}
          onChange={(arabic) => setVoiceProfile(ws.id, { digits: arabic ? "arabic_indic" : "western" })}
        />
      </div>
    </Section>
  );
}

function CommitInput({ value, label, placeholder, onCommit }: { value: string; label: string; placeholder: string; onCommit: (v: string) => void }) {
  const [draft, setDraft] = useState(value);
  return (
    <span role="cell" className="min-w-0">
      <InputField
        size="sm"
        aria-label={label}
        value={draft}
        dir="auto"
        placeholder={placeholder}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => {
          const next = draft.trim();
          if (next !== value) onCommit(next);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
          if (e.key === "Escape") setDraft(value);
        }}
      />
    </span>
  );
}
