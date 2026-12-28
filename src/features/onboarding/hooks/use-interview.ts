"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { errorText } from "@/lib/api/errorText";
import type { Lang, Workspace } from "@/types";
import { answerInterview, closeInterview, draftInterview, getInterview, startInterview, type Interview } from "../api/interview.api";
import { pick } from "../copy";
import { STRATEGY_COPY as c } from "../strategy-copy";
import { openQuestion } from "../utils/interview";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** A next question that is slow to come is looked for this often: the server puts a prepared one in its place. */
const LOOK_AGAIN_MS = 5_000;
/** Longer than any question takes to word. */
const ANSWER_TIMEOUT_MS = 50_000;

const codeOf = (err: unknown) => (err instanceof ApiError ? ((err.data as { code?: string } | null)?.code ?? "") : "");

/** A new brand saves in the background, so the server may not know it for a few seconds. */
async function load(brandId: string) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await getInterview(brandId);
    } catch (err) {
      if (attempt === 7 || !(err instanceof ApiError) || err.status !== 404) throw err;
      await wait(700);
    }
  }
}

/** Nabeeh's interview of this person on this brand. The server keeps it; this shows it and moves it on. */
export function useInterview(ws: Workspace, lang: Lang) {
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [gaps, setGaps] = useState<string[]>([]);
  const [interview, setInterview] = useState<Interview | null>(null);
  const [busy, setBusy] = useState<"" | "start" | "answer" | "draft" | "close">("");
  const [error, setError] = useState<string | null>(null);
  /** The answer on its way, shown in the chat until the server has it. */
  const [sending, setSending] = useState<string | null>(null);
  const running = useRef(false);

  const refresh = useCallback(async () => {
    try {
      const got = await load(ws.id);
      setGaps(got.gaps);
      setInterview(got.interview);
      setState("ready");
      return got;
    } catch {
      setState("failed");
      return null;
    }
  }, [ws.id]);

  useEffect(() => {
    let live = true;
    load(ws.id)
      .then((got) => {
        if (!live) return;
        setGaps(got.gaps);
        setInterview(got.interview);
        setState("ready");
      })
      .catch(() => live && setState("failed"));
    return () => {
      live = false;
    };
  }, [ws.id]);

  const lost = !busy && interview?.status === "active" && !openQuestion(interview);
  useEffect(() => {
    if (!lost) return;
    const timer = setInterval(() => void refresh(), LOOK_AGAIN_MS);
    return () => clearInterval(timer);
  }, [lost, refresh]);

  /** Runs one step at a time; false when it failed. */
  const run = useCallback(
    async (kind: Exclude<typeof busy, "">, action: () => Promise<Interview | null>, fallback: { en: string; ar: string }) => {
      if (running.current) return false;
      running.current = true;
      setBusy(kind);
      setError(null);
      try {
        setInterview(await action());
        return true;
      } catch (err) {
        const code = codeOf(err);
        const current = (err instanceof ApiError ? (err.data as { interview?: Interview } | null) : null)?.interview;
        if (code === "already_answered" && current) {
          // Sent twice, or answered in another tab: carry on from where it is.
          setInterview(current);
          return true;
        }
        if (code === "too_many_interviews") setError(pick(c.tooMany, lang));
        else if (code === "draft_limit") setError(pick(c.draftLimit, lang));
        else if (err instanceof ApiError && err.status >= 500) setError(pick(fallback, lang));
        else setError(errorText(err, lang, fallback));
        return false;
      } finally {
        running.current = false;
        setBusy("");
      }
    },
    [lang]
  );

  const start = () => run("start", async () => (await startInterview(ws.id, lang)).interview, c.loadFailed);

  async function answer(text: string | null) {
    const question = openQuestion(interview);
    if (!interview || !question) return false;
    setSending(text ?? "");
    const step = answerInterview(ws.id, interview.id, { index: question.index, ...(text === null ? { skip: true } : { text }) }).then((r) => r.interview);
    const slow = wait(ANSWER_TIMEOUT_MS).then(async () => (await getInterview(ws.id)).interview);
    const ok = await run("answer", () => Promise.race([step, slow]), c.sendFailed);
    setSending(null);
    return ok;
  }

  const draft = () => run("draft", async () => (interview ? (await draftInterview(ws.id, interview.id)).interview : null), c.writeFailed);

  /** Closes it, then looks at what the Strategy is still missing. */
  async function close() {
    if (interview) await run("close", async () => (await closeInterview(ws.id, interview.id)).interview, c.loadFailed);
    return refresh();
  }

  return { state, gaps, interview, busy, error, sending, refresh, start, answer, draft, close };
}

export type InterviewControls = ReturnType<typeof useInterview>;
