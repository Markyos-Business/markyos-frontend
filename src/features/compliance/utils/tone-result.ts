/**
 * The tone check's detailed result (ticket of 24 Dec 2026): problem
 * sentences to highlight, the sentence as it reads with a note's fix in
 * place, and Replace, which changes only the words a note points at.
 * Offsets are characters in the text as checked (the server sends it back).
 */
import type { ToneFlagKind } from "../tone-copy";

export type ToneSeverity = "high" | "medium" | "low";

export type ToneFlag = {
  excerpt: string;
  kind: ToneFlagKind;
  trait: string | null;
  issue: string;
  suggestion: string;
  start: number;
  end: number;
  word?: string;
  /** Absent on an older server: worked out from the kind. */
  severity?: ToneSeverity;
  sentenceStart?: number;
  sentenceEnd?: number;
};

const SEVERITY_RANK: Record<ToneSeverity, number> = { high: 0, medium: 1, low: 2 };
const KIND_RANK: Record<ToneFlagKind, number> = { term: 0, register: 1, trait: 2, clarity: 3 };

export const severityOf = (f: ToneFlag): ToneSeverity =>
  f.severity ?? (f.kind === "term" ? "high" : f.kind === "clarity" ? "low" : "medium");

/** The sentence a note sits in, [start, end). */
export const sentenceOf = (f: ToneFlag): [number, number] => [
  Math.min(f.sentenceStart ?? f.start, f.start),
  Math.max(f.sentenceEnd ?? f.end, f.end),
];

/** Most important first: a word the brand avoids above a style note. */
export function byImportance(flags: ToneFlag[]): ToneFlag[] {
  return [...flags].sort(
    (a, b) =>
      SEVERITY_RANK[severityOf(a)] - SEVERITY_RANK[severityOf(b)] ||
      KIND_RANK[a.kind] - KIND_RANK[b.kind] ||
      a.start - b.start,
  );
}

export type SentenceGroup = { start: number; end: number; severity: ToneSeverity; flags: ToneFlag[] };

/**
 * One group per problem sentence, in reading order, with the most serious
 * note's severity. Sentences that overlap (a quote across two) merge.
 */
export function sentenceGroups(flags: ToneFlag[]): SentenceGroup[] {
  const spans = flags.map((f) => ({ span: sentenceOf(f), f })).sort((a, b) => a.span[0] - b.span[0]);
  const groups: SentenceGroup[] = [];
  for (const { span, f } of spans) {
    const last = groups[groups.length - 1];
    if (last && span[0] < last.end) {
      last.end = Math.max(last.end, span[1]);
      last.flags.push(f);
      if (SEVERITY_RANK[severityOf(f)] < SEVERITY_RANK[last.severity]) last.severity = severityOf(f);
    } else {
      groups.push({ start: span[0], end: span[1], severity: severityOf(f), flags: [f] });
    }
  }
  for (const g of groups) g.flags = byImportance(g.flags);
  return groups;
}

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean);
const same = (a?: string, b?: string) => !!a && !!b && a.toLocaleLowerCase() === b.toLocaleLowerCase();

/**
 * Where the fix goes. A Glossary term often repeats the word beside the
 * one it replaces ("luxury" → "specialty coffee" before "coffee"), so a
 * neighbouring word the fix already ends or starts with is taken in too:
 * "specialty coffee", never "specialty coffee coffee".
 */
export function fixSpan(text: string, f: ToneFlag): [number, number] {
  let [start, end] = [f.start, f.end];
  const fix = words(f.suggestion);
  const after = /^(\s+)(\S+?)(?=[\s.,!?؟،؛:;]|$)/u.exec(text.slice(end));
  if (after && fix.length > 1 && same(fix[fix.length - 1], after[2])) end += after[0].length;
  const before = /(?:^|\s)(\S+)(\s+)$/u.exec(text.slice(0, start));
  if (before && fix.length > 1 && same(fix[0], before[1])) start -= before[1].length + before[2].length;
  return [start, end];
}

/** The note's sentence as it reads with the fix in place, or null without a fix. */
export function rewrittenSentence(text: string, f: ToneFlag): string | null {
  if (!f.suggestion) return null;
  const [ss, se] = sentenceOf(f);
  const [start, end] = fixSpan(text, f);
  return (text.slice(Math.min(ss, start), start) + f.suggestion + text.slice(end, Math.max(se, end))).trim();
}

/**
 * Replace: the note's words become its fix and nothing else in the text
 * changes. The note goes, as does any other note on the same words; the
 * rest move with the text.
 */
export function applyFix(text: string, flags: ToneFlag[], f: ToneFlag): { text: string; flags: ToneFlag[] } {
  const [start, end] = fixSpan(text, f);
  const next = text.slice(0, start) + f.suggestion + text.slice(end);
  const delta = f.suggestion.length - (end - start);
  const shift = (n: number) => (n >= end ? n + delta : n);
  const kept = flags
    .filter((o) => o !== f && (o.end <= start || o.start >= end))
    .map((o) => {
      const [ss, se] = sentenceOf(o);
      return { ...o, start: shift(o.start), end: shift(o.end), sentenceStart: shift(ss), sentenceEnd: shift(se) };
    });
  return { text: next, flags: kept };
}

/** The text with every note's fix in place, the most important first where two touch the same words. */
export function applyAllFixes(text: string, flags: ToneFlag[]): string {
  let next = { text, flags };
  for (;;) {
    const fix = byImportance(next.flags).find((f) => f.suggestion);
    if (!fix) return next.text;
    next = applyFix(next.text, next.flags, fix);
  }
}

/** The key term that says not to write `word`, as {say in the reader's language}. */
export function insteadOf(
  word: string,
  keyTerms: { say?: string; sayAr?: string; avoid?: string }[],
  isAr: boolean,
): string {
  const plain = word.trim().toLocaleLowerCase();
  const hit = keyTerms.find((t) =>
    (t.avoid ?? "")
      .split(/[,،;؛/\n]+/)
      .map((w) => w.trim().toLocaleLowerCase())
      .includes(plain),
  );
  if (!hit) return "";
  const arabic = /[\u0600-\u06FF]/.test(word);
  const first = arabic ? hit.sayAr : hit.say;
  const other = arabic ? hit.say : hit.sayAr;
  return (first || other || (isAr ? hit.sayAr : hit.say) || "").trim();
}
