"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { AlertBanner, Avatar, Button, ChatComposer, TypingDots, useDialog } from "@/components/ui";
import type { Lang } from "@/types";
import type { Interview } from "../api/interview.api";
import { pick } from "../copy";
import type { InterviewControls } from "../hooks/use-interview";
import { STRATEGY_COPY as c } from "../strategy-copy";
import { openQuestion } from "../utils/interview";
import { TaskCard } from "./task-shell";

/** The server's limit for one answer. */
const MAX_ANSWER = 2000;
/** Fewer answers than this make a poor draft, so writing early isn't offered before them. */
const ENOUGH = 3;

const Bubble = ({ mine, who, children }: { mine?: boolean; who: string; children: ReactNode }) => (
  <li
    data-turn={mine ? "user" : "assistant"}
    className={`max-w-[85%] animate-fade-up rounded-card px-space-5 py-space-4 text-body ${mine ? "self-end rounded-ee-sm bg-text text-surface-0" : "self-start rounded-es-sm bg-surface-2 text-text"}`}
  >
    <span className="sr-only">{who}: </span>
    {children}
  </li>
);

/** Nabeeh's questions and the founder's answers, one at a time. */
export function InterviewChat({ interview, controls, lang, onLater }: { interview: Interview; controls: InterviewControls; lang: Lang; onLater: () => void }) {
  const p = (copy: { en: string; ar: string }) => pick(copy, lang);
  const { confirm } = useDialog();
  const { busy, error, sending } = controls;
  const [text, setText] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const question = openQuestion(interview);
  const waiting = busy === "answer" || !question;

  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [interview.turns.length, sending]);

  async function send() {
    const answer = text.trim();
    if (!answer || waiting) return;
    setText("");
    // Not saved: it comes back to the box to send again.
    if (!(await controls.answer(answer))) setText(answer);
  }

  async function writeNow() {
    const ok = await confirm({ title: p(c.writeConfirmTitle), body: p(c.writeConfirmBody), confirmLabel: p(c.writeConfirm), isAr: lang === "ar" });
    if (ok) void controls.draft();
  }

  return (
    <TaskCard className="flex flex-col gap-space-8" data-interview="chat">
      <div className="flex items-center gap-space-5">
        <Avatar variant="nabeeh" size={40} state={waiting ? "thinking" : text.trim() ? "listening" : "asking"} />
        <div className="flex min-w-0 flex-1 flex-col">
          <h1 className="text-h4 font-bold text-text">{p(c.chatTitle)}</h1>
          <p className="text-caption text-text-muted" data-interview-progress>
            {p(c.progress(interview.turns.length, interview.total))}
          </p>
        </div>
        <Button variant="secondary" onClick={onLater}>
          {p(c.later)}
        </Button>
      </div>

      <ol className="flex flex-col gap-space-4" aria-live="polite" aria-busy={waiting}>
        {interview.turns.map((turn) => (
          <TurnRows key={turn.index} question={turn.question} answer={turn.answer} skipped={turn.skipped} lang={lang} />
        ))}
        {sending && (
          <Bubble mine who={p(c.you)}>
            <p dir="auto" className="whitespace-pre-line">
              {sending}
            </p>
          </Bubble>
        )}
        {waiting && (
          <li className="flex h-ctl-md animate-fade-up items-center self-start rounded-card rounded-es-sm bg-surface-2 px-space-5" data-interview-thinking>
            <TypingDots label={p(c.thinking)} />
          </li>
        )}
      </ol>

      <div className="flex flex-col gap-space-4">
        <AlertBanner message={error ?? undefined} />
        <ChatComposer
          label={p(c.answer)}
          placeholder={p(c.placeholder)}
          maxLength={MAX_ANSWER}
          value={text}
          onChange={setText}
          onSend={() => void send()}
          busy={waiting}
          sendLabel={p(c.send)}
          countLabel={(n, of) => p(c.count(n, of))}
          autoFocus
        />
        <div className="flex flex-wrap items-center justify-between gap-ctl-row">
          <Button variant="ghost" disabled={waiting} onClick={() => void controls.answer(null)}>
            {p(c.skip)}
          </Button>
          {interview.answered >= ENOUGH && (
            <Button variant="ghost" disabled={waiting} onClick={() => void writeNow()}>
              {p(c.writeNow)}
            </Button>
          )}
        </div>
        <div ref={end} />
      </div>
    </TaskCard>
  );
}

function TurnRows({ question, answer, skipped, lang }: { question: string; answer: string; skipped: boolean; lang: Lang }) {
  return (
    <>
      <Bubble who={pick(c.nabeeh, lang)}>
        <p dir="auto" className="whitespace-pre-line">
          {question}
        </p>
      </Bubble>
      {answer && (
        <Bubble mine who={pick(c.you, lang)}>
          <p dir="auto" className="whitespace-pre-line">
            {answer}
          </p>
        </Bubble>
      )}
      {skipped && <li className="self-end text-caption text-text-muted">{pick(c.skipped, lang)}</li>}
    </>
  );
}
