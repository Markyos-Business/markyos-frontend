"use client";

import { useApp } from "@/contexts/AppContext";
import type { TeamPageView } from "../../hooks/use-team-page";
import { InviteMemberForm } from "./invite-member-form";
import { TeamList, teamWithOwner } from "./team-list";

/** The brand's people and their roles in one card, with the invite panel above it (Stitch c25). */
export function TeamSection({ ws, isAr, myRole, canGovern, editorsFull, editorsFullNote, isSeated, onUpgrade, adding, onDone }: TeamPageView & { /** The invite form is open (its button is in the page header). */ adding: boolean; onDone: () => void }) {
  const { state } = useApp();
  const t = (en: string, ar: string) => (isAr ? ar : en);
  const isOwner = myRole === "owner";
  const count = teamWithOwner(ws, isOwner ? state.session : null).length;
  return (
    <>
      {adding && canGovern && <InviteMemberForm ws={ws} isAr={isAr} canGovern={canGovern} editorsFull={editorsFull} editorsFullNote={editorsFullNote} isSeated={isSeated} onUpgrade={onUpgrade} onDone={onDone} />}
      <section className="shrink-0 overflow-hidden rounded-card border border-hairline bg-surface-0">
        <div className="flex flex-col gap-space-1 border-b border-hairline px-space-8 py-space-6">
          <h2 className="text-h4 font-semibold tabular-nums text-text">{`${t("Brand members", "أعضاء العلامة")} (${count})`}</h2>
          {!canGovern && <p className="text-caption text-text-muted">{t("Only the brand owner can manage the team. Ask the owner to add someone or change a role.", "مالك العلامة وحده يدير الفريق. اطلب منه إضافة شخص أو تغيير دوره.")}</p>}
          {canGovern && ws.team.length === 0 && <p className="text-caption text-text-muted">{t("Just you so far. Invite editors to collaborate or reviewers to read and leave feedback.", "أنت وحدك حتى الآن. ادعُ محرّرين للعمل معك أو مراجعين للقراءة وإبداء الملاحظات.")}</p>}
        </div>
        <TeamList ws={ws} isAr={isAr} canGovern={canGovern} isOwner={isOwner} editorsFull={editorsFull} editorsFullNote={editorsFullNote} isSeated={isSeated} />
      </section>
    </>
  );
}
