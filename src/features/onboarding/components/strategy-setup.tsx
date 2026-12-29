"use client";

import { type ReactNode, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertBanner, Avatar, Badge, Button, FileDropzone, Icon, RadioCardGroup, TypingDots } from "@/components/ui";
import { useBrandPage } from "@/contexts/pageGuards";
import { useInterfaceLang } from "@/contexts/useInterfaceLang";
import { ImportStrategyModal } from "@/features/strategy";
import { accountCapabilities } from "@/lib/data/accountExperience";
import type { Lang, Workspace } from "@/types";
import { trackOnboarding } from "../api/onboarding.api";
import { pick } from "../copy";
import { useInterview, type InterviewControls } from "../hooks/use-interview";
import { STRATEGY_COPY as c, TOPICS, strategyWays, type StrategyStart } from "../strategy-copy";
import { interviewStage } from "../utils/interview";
import { InterviewChat } from "./interview-chat";
import { TaskCard, TaskHead, TaskShell } from "./task-shell";

const ACCEPT = ".docx,.pdf,.md,.txt";
const MAX_BYTES = 25 * 1024 * 1024;

/**
 * /w/[slug]/strategy-setup: a founder meets Nabeeh (onboarding card, 1 Dec
 * 2026). Nabeeh reads the strategy they have and asks only about the gaps;
 * with none, it interviews them. Either way they review before it's saved.
 */
export function StrategySetup({ slug, source }: { slug: string; source: StrategyStart | null }) {
  const page = useBrandPage(slug);
  return page ? <Gate key={page.workspace.id} ws={page.workspace} source={source} /> : null;
}

/** A company's own brand only: a studio has the client's questionnaire, and the demo is finished already. */
function Gate({ ws, source }: { ws: Workspace; source: StrategyStart | null }) {
  const router = useRouter();
  const allowed = accountCapabilities(ws.ownerAccountType ?? "studio").companyAi && !ws.isDemo;
  const strategy = `/w/${ws.slug}/strategy`;
  useEffect(() => {
    if (!allowed) router.replace(strategy);
  }, [allowed, router, strategy]);
  return allowed ? <Body ws={ws} source={source} /> : null;
}

function Body({ ws, source }: { ws: Workspace; source: StrategyStart | null }) {
  const { lang } = useInterfaceLang();
  const router = useRouter();
  const controls = useInterview(ws, lang);
  const { interview, state, busy } = controls;
  const [way, setWay] = useState<StrategyStart | null>(source);
  const [file, setFile] = useState<File | null>(null);
  const [reviewing, setReviewing] = useState(false);
  /** Something was just added to the Strategy: from a file, or from the interview. */
  const [added, setAdded] = useState<StrategyStart | null>(null);
  const home = `/w/${ws.slug}/overview`;
  const stage = interviewStage(interview);

  const view =
    state !== "ready" ? state : busy === "draft" ? "writing" : interview ? stage : added === "interview" || !controls.gaps.length ? "done" : way === "file" && !added ? "file" : way || added ? "intro" : "choose";

  return (
    <TaskShell ws={ws} lang={lang} screen="strategy" stage={view === "chat" ? "chat" : view} width="medium" badge={<Badge>{pick(c.page, lang)}</Badge>}>
      {view === "loading" && <Waiting label={pick(c.thinking, lang)} />}
      {view === "failed" && <Notice lang={lang} title={pick(c.loadFailed, lang)} action={<Button variant="primary" onClick={() => void controls.refresh()}>{pick(c.retry, lang)}</Button>} />}
      {view === "choose" && <Choose lang={lang} onChoose={setWay} />}
      {view === "file" && <GiveFile lang={lang} onFile={setFile} onNone={() => setWay("interview")} />}
      {view === "intro" && <Intro ws={ws} lang={lang} controls={controls} afterFile={added === "file"} onFile={() => setWay("file")} onLater={() => router.push(home)} />}
      {view === "chat" && interview && <InterviewChat interview={interview} controls={controls} lang={lang} onLater={() => router.push(home)} />}
      {view === "writing" && <Waiting label={pick(c.writing, lang)} line={pick(c.writingLine, lang)} />}
      {(view === "write" || view === "review") && interview && (
        <Notice
          lang={lang}
          data-interview={view}
          title={pick(view === "write" ? c.allAnswered : c.readyTitle, lang)}
          sub={pick(view === "write" ? c.allAnsweredSub : c.readySub(interview.proposal?.found ?? 0), lang)}
          error={controls.error}
          action={
            view === "write" ? (
              <Button variant="primary" size="lg" iconEnd={<Icon name="sparkles" size={16} />} onClick={() => void controls.draft()}>
                {pick(c.writeConfirm, lang)}
              </Button>
            ) : (
              <Button variant="primary" size="lg" onClick={() => setReviewing(true)}>
                {pick(c.review, lang)}
              </Button>
            )
          }
          other={
            view === "review" && interview.draftsLeft > 0 ? (
              <Button variant="ghost" onClick={() => void controls.draft()}>
                {pick(c.again, lang)}
              </Button>
            ) : undefined
          }
        />
      )}
      {(view === "empty" || view === "thin") && (
        <Notice
          lang={lang}
          data-interview={view}
          title={pick(c.nothingTitle, lang)}
          sub={pick(view === "empty" ? c.nothingSub : c.emptyDraft, lang)}
          error={controls.error}
          action={
            <Button variant="primary" size="lg" loading={busy === "close"} onClick={() => void controls.close()}>
              {pick(c.startAgain, lang)}
            </Button>
          }
          other={<Button variant="ghost" href={`/w/${ws.slug}/strategy`}>{pick(c.byHand, lang)}</Button>}
        />
      )}
      {view === "done" && <Done ws={ws} lang={lang} gaps={controls.gaps} onRest={() => setAdded("file")} />}

      {file && (
        <ImportStrategyModal
          ws={ws}
          source={{ kind: "file", file }}
          onApplied={async () => {
            await controls.refresh();
            setAdded("file");
          }}
          onClose={() => setFile(null)}
        />
      )}
      {reviewing && interview?.proposal && (
        <ImportStrategyModal
          ws={ws}
          source={{ kind: "interview", proposal: interview.proposal }}
          onApplied={async () => {
            setAdded("interview");
            await controls.close();
          }}
          onClose={() => setReviewing(false)}
        />
      )}
    </TaskShell>
  );
}

const Waiting = ({ label, line }: { label: string; line?: string }) => (
  <TaskCard>
    <div role="status" className="flex flex-col items-center gap-space-5 py-space-11 text-center">
      <Avatar variant="nabeeh" size={96} state="thinking" />
      <TypingDots label={label} />
      <p className="text-body text-text">{label}</p>
      {line && <p className="text-caption text-text-muted">{line}</p>}
    </div>
  </TaskCard>
);

/** One thing to say, and the way on. */
function Notice({ title, sub, error, action, other, ...rest }: { lang: Lang; title: string; sub?: string; error?: string | null; action: ReactNode; other?: ReactNode; "data-interview"?: string }) {
  return (
    <TaskCard className="flex flex-col gap-space-8" {...rest}>
      <TaskHead title={title} sub={sub} side={<Avatar variant="nabeeh" size={64} />} />
      <AlertBanner message={error ?? undefined} />
      <div className="flex flex-wrap items-center gap-ctl-row">
        {action}
        {other}
      </div>
    </TaskCard>
  );
}

function Choose({ lang, onChoose }: { lang: Lang; onChoose: (way: StrategyStart) => void }) {
  return (
    <TaskCard className="flex flex-col gap-space-8" data-interview="choose">
      <TaskHead title={pick(c.chooseTitle, lang)} sub={pick(c.chooseSub, lang)} side={<Avatar variant="nabeeh" size={64} />} />
      <RadioCardGroup label={pick(c.chooseTitle, lang)} options={strategyWays(lang)} value={null} onChange={onChoose} />
    </TaskCard>
  );
}

function GiveFile({ lang, onFile, onNone }: { lang: Lang; onFile: (file: File) => void; onNone: () => void }) {
  return (
    <TaskCard className="flex flex-col gap-space-8" data-interview="file">
      <TaskHead title={pick(c.fileTitle, lang)} sub={pick(c.fileSub, lang)} side={<Avatar variant="nabeeh" size={64} />} />
      <FileDropzone label={pick(c.drop, lang)} accept={ACCEPT} acceptLabel={pick(c.types, lang)} maxBytes={MAX_BYTES} multiple={false} onFiles={(files) => files[0] && onFile(files[0])} />
      <Button variant="ghost" className="self-start" onClick={onNone}>
        {pick(c.noFile, lang)}
      </Button>
    </TaskCard>
  );
}

function Intro({ ws, lang, controls, afterFile, onFile, onLater }: { ws: Workspace; lang: Lang; controls: InterviewControls; afterFile: boolean; onFile: () => void; onLater: () => void }) {
  const p = (copy: { en: string; ar: string }) => pick(copy, lang);
  const { gaps, busy, error } = controls;
  // Some of it is written: say what's missing. With all of it to ask, the list would only repeat the questions.
  const partly = gaps.length < Object.keys(TOPICS).length;
  const byHand = `/w/${ws.slug}/strategy`;
  return (
    <TaskCard className="flex flex-col gap-space-8" data-interview="intro">
      <TaskHead title={p(partly ? c.gapsTitle : c.introTitle)} sub={p(partly ? c.gapsSub : c.introSub)} side={<Avatar variant="nabeeh" size={96} appear />} />
      {partly && (
        <ul className="flex flex-wrap gap-space-3" data-interview-gaps>
          {gaps.map((g) => (
            <li key={g}>
              <Badge>{p(TOPICS[g] ?? { en: g, ar: g })}</Badge>
            </li>
          ))}
        </ul>
      )}
      <ul className="flex flex-col gap-space-4 text-body text-text">
        {[
          { icon: "forum", text: p(c.promises.length(Math.min(gaps.length + 2, 10))) },
          { icon: "history", text: p(c.promises.leave) },
          { icon: "lock", text: p(c.promises.private) },
        ].map((row) => (
          <li key={row.icon} className="flex items-start gap-space-4">
            <Icon name={row.icon} size={18} className="mt-1 shrink-0 text-text-muted" />
            {row.text}
          </li>
        ))}
      </ul>
      <AlertBanner message={(ws.companyFree ? p(c.noNabeeh) : error) ?? undefined} tone={ws.companyFree ? "info" : "danger"} />
      <div className="flex flex-wrap items-center gap-ctl-row">
        {ws.companyFree ? (
          <Button variant="primary" size="lg" href={byHand}>
            {p(c.byHand)}
          </Button>
        ) : (
          <Button variant="primary" size="lg" loading={busy === "start"} onClick={() => void controls.start()}>
            {p(c.start)}
          </Button>
        )}
        {!afterFile && !partly && (
          <Button variant="ghost" onClick={onFile}>
            {p(c.haveAFile)}
          </Button>
        )}
        <Button variant="ghost" onClick={onLater}>
          {p(c.later)}
        </Button>
      </div>
    </TaskCard>
  );
}

function Done({ ws, lang, gaps, onRest }: { ws: Workspace; lang: Lang; gaps: string[]; onRest: () => void }) {
  const p = (copy: { en: string; ar: string }) => pick(copy, lang);
  useEffect(() => {
    void trackOnboarding("strategy_started", { gaps: gaps.length }, ws.id);
    // Once, as the page is reached.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <TaskCard className="flex flex-col gap-space-8" data-interview="done">
      <TaskHead title={p(gaps.length ? c.doneTitle : c.fullTitle)} sub={p(gaps.length ? c.doneSub : c.fullSub)} side={<Avatar variant="nabeeh" size={64} state="pleased" />} />
      {gaps.length > 0 && (
        <div className="flex flex-wrap items-center gap-space-3">
          <span className="text-body text-text-muted">{p(c.stillMissing)}</span>
          {gaps.map((g) => (
            <Badge key={g}>{p(TOPICS[g] ?? { en: g, ar: g })}</Badge>
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-ctl-row">
        <Button variant="primary" size="lg" href={`/w/${ws.slug}/strategy`}>
          {p(c.open)}
        </Button>
        {gaps.length > 0 && (
          <Button variant="ghost" onClick={onRest}>
            {p(c.answerRest)}
          </Button>
        )}
      </div>
    </TaskCard>
  );
}
