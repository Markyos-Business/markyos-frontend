"use client";

import { useRef } from "react";
import { Button, Icon, IconButton, Stagger } from "@/components/ui";
import type { MoodboardProjectsView as Props } from "../../hooks/projects/use-moodboard-projects-page";
import { MoodboardFootnote } from "../shared/moodboard-footnote";
import { MoodboardIntro } from "../shared/moodboard-intro";
import { TemplatePicker } from "../shared/template-picker";
import { BoardProjectCard } from "./board-project-card";
import { useApp, useAppActions } from "@/contexts/AppContext";
import { capabilitiesOn } from "@/lib/data/access";

/**
 * The moodboard as projects: each board is its own piece of work, opened on
 * its own page, rather than tabs over one shared canvas. Starting one is
 * choosing a method (or just dropping in references).
 */
export function MoodboardProjectsView({ ws, isAr, boards, picking, onPicking, onCreate, onUploadNew, onRename, onDuplicate, onDelete }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const assets = new Map(ws.assets.map((a) => [a.id, a]));
  const { setDirection } = useAppActions();
  const { state } = useApp();
  const { canEdit } = capabilitiesOn(ws, state.session);
  const empty = boards.length === 0;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-space-8 overflow-auto mk-column-wide pb-24 pt-space-10">
      <div className="flex flex-wrap items-start justify-between gap-ctl-row">
        <MoodboardIntro isAr={isAr} compact={false} hidden={false} />
        {!empty && (
          <div className="flex shrink-0 items-center gap-ctl-row">
            <Button variant="secondary" icon={<Icon name="upload" size={16} />} onClick={() => fileRef.current?.click()}>
              {isAr ? "ارفع مراجع" : "Upload references"}
            </Button>
            <Button variant="primary" icon={<Icon name="plus" size={16} />} onClick={() => onPicking(!picking)} aria-expanded={picking}>
              {isAr ? "لوح جديد" : "New board"}
            </Button>
          </div>
        )}
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) onUploadNew(Array.from(e.target.files));
          e.target.value = "";
        }}
      />

      {(picking || empty) && (
        <section className="flex flex-col gap-space-4" aria-label={isAr ? "ابدأ لوحًا جديدًا" : "Start a new board"}>
          {!empty && (
            <div className="flex items-center justify-between gap-ctl-row">
              <h2 className="text-h5 font-bold text-text">{isAr ? "ابدأ لوحًا جديدًا" : "Start a new board"}</h2>
              <IconButton icon="times" label={isAr ? "إغلاق" : "Close"} onClick={() => onPicking(false)} />
            </div>
          )}
          <TemplatePicker isAr={isAr} onPick={onCreate} onUpload={() => fileRef.current?.click()} hasBoard={!empty} />
        </section>
      )}

      {!empty && (
        <Stagger className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {boards.map((b) => (
            <BoardProjectCard
              key={b.id}
              board={b}
              slug={ws.slug}
              assets={assets}
              isAr={isAr}
              onRename={() => onRename(b)}
              onDuplicate={() => onDuplicate(b)}
              onDelete={() => onDelete(b)}
              chosen={ws.direction?.boardId === b.id}
              onChooseDirection={canEdit ? (on) => setDirection(ws.id, on ? b.id : null) : undefined}
            />
          ))}
        </Stagger>
      )}

      <MoodboardFootnote slug={ws.slug} isAr={isAr} hidden={false} />
    </div>
  );
}
