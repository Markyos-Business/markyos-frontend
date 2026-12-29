/**
 * Client-side text extraction + heuristic section-splitting for the
 * "Import from file" feature on the Strategy page. Everything here runs in
 * the browser — no server, no AI call. It only recognizes headings that
 * literally appear in the document; it never invents content for a field
 * it couldn't find text for.
 *
 * It reads both scripts. A strategy deck written in Arabic is the normal case
 * for this product, and a matcher that only knew "Vision" silently returned
 * nothing for half its users — which looks identical to a broken importer.
 */

export type SingleStrategyKey =
  | "purpose"
  | "vision"
  | "mission"
  | "targetAudienceSummary"
  | "positioningStatement"
  | "uvp";

export interface ParsedListItem {
  title: string;
  description: string;
}

export interface ParsedPersona {
  name: string;
  role: string;
  description: string;
}

export interface ParsedVoiceTrait {
  trait: string;
  doExample: string;
  dontExample: string;
}

export interface ParsedStrategy {
  purpose?: string;
  vision?: string;
  mission?: string;
  targetAudienceSummary?: string;
  positioningStatement?: string;
  uvp?: string;
  coreValues?: ParsedListItem[];
  competitors?: ParsedListItem[];
  personas?: ParsedPersona[];
  voiceTraits?: ParsedVoiceTrait[];
  /** The literal heading line each field was taken from, so a review screen
   *  can show its evidence instead of asking for trust. */
  headings: Partial<Record<HeadingKey, string>>;
  /** Lines that read as headings but matched nothing known. Surfacing these is
   *  what turns "found nothing" into "found these, didn't recognise them". */
  unmatched: string[];
  /** What no recognised section took, whole, under its own heading ("" when it has none), with where it is (0-100). */
  others?: { title: string; text: string; at: number }[];
}

const MAX_TEXT_LENGTH = 1200;
const MAX_LIST_ITEMS = 12;
/** A heading is a short line. Past this, it's a paragraph that starts with a word. */
const MAX_HEADING_LENGTH = 70;

type ListKey = "coreValues" | "competitors" | "personas" | "voiceTraits";
export type HeadingKey = SingleStrategyKey | ListKey;

/**
 * Arabic has several orthographic variants that mean the same word to a
 * reader and different strings to `===`: the alef forms, the two ya, the
 * ta-marbuta, optional diacritics, and tatweel used for justification. A
 * document typed in one convention must still match an alias written in
 * another, so both sides are normalized before comparison.
 */
function normalizeArabic(s: string): string {
  return s
    .replace(/[ً-ْٰ]/g, "") // harakat
    .replace(/ـ/g, "") // tatweel
    .replace(/[آأإ]/g, "ا") // آ أ إ → ا
    .replace(/ى/g, "ي") // ى → ي
    .replace(/ة/g, "ه"); // ة → ه
}

/** Strips the decoration around a heading: numbering, markdown, bullets, trailing colons. */
function normalizeHeading(raw: string): string {
  return normalizeArabic(
    raw
      .replace(/^[\s#*_>•\-–—]+/, "")
      .replace(/^[\d٠-٩]+[.)\-–]\s*/, "") // "1. ", "٢) "
      .replace(/^[\d٠-٩]+(\.[\d٠-٩]+)+\s*/, "") // "1.2 "
      .replace(/[:：\-–—*_]+\s*$/, "")
      .trim()
      .toLowerCase()
  ).replace(/\s+/g, " ");
}

const HEADING_ALIASES: { key: HeadingKey; patterns: string[] }[] = [
  {
    key: "purpose",
    patterns: [
      "purpose", "brand purpose", "our purpose", "why we exist", "reason for being",
      "الغاية", "غايتنا", "الغرض", "هدفنا", "غاية العلامة", "غاية البراند", "لماذا نوجد", "سبب وجودنا",
    ],
  },
  {
    key: "vision",
    patterns: ["vision", "vision statement", "our vision", "brand vision", "الرؤية", "رؤيتنا", "رؤية العلامة", "رؤية البراند"],
  },
  {
    key: "mission",
    patterns: ["mission", "mission statement", "our mission", "brand mission", "الرسالة", "رسالتنا", "مهمتنا", "رسالة العلامة", "رسالة البراند"],
  },
  {
    key: "coreValues",
    patterns: [
      "core values", "brand values", "our values", "values", "guiding principles", "principles",
      "القيم", "قيمنا", "القيم الجوهرية", "القيم الأساسية", "المبادئ", "مبادئنا",
    ],
  },
  {
    key: "targetAudienceSummary",
    patterns: [
      "target audience", "audience", "target market", "target audience & personas",
      "target audience and personas", "who we serve", "customer profile",
      "الجمهور", "الجمهور المستهدف", "جمهورنا", "السوق المستهدف", "الفئة المستهدفة", "العملاء المستهدفون",
    ],
  },
  {
    key: "personas",
    patterns: [
      "personas", "audience personas", "customer personas", "buyer personas", "user personas",
      "الشخصيات", "شخصيات الجمهور", "شخصيات العملاء", "نماذج العملاء",
    ],
  },
  {
    key: "competitors",
    patterns: [
      "competitive analysis", "competitors", "competition", "competitive landscape", "market landscape",
      "تحليل المنافسين", "المنافسون", "المنافسين", "المشهد التنافسي", "تحليل السوق",
    ],
  },
  {
    key: "positioningStatement",
    patterns: [
      "brand positioning", "positioning statement", "positioning", "market position",
      "التموضع", "تموضع العلامة", "تموضع البراند", "بيان التموضع", "الموقع التنافسي",
    ],
  },
  {
    key: "uvp",
    patterns: [
      "unique value proposition", "uvp", "value proposition", "unique selling proposition", "usp",
      "عرض القيمة", "عرض القيمة الفريد", "القيمة المضافة", "ما يميزنا",
    ],
  },
  {
    key: "voiceTraits",
    patterns: [
      "tone of voice", "voice and tone", "voice & tone", "brand voice", "personality and tone",
      "personality & tone", "brand personality", "tone",
      "النبرة", "نبرة الصوت", "الصوت والنبرة", "الشخصية والنبرة", "شخصية العلامة", "شخصية البراند", "نبرة البراند", "أسلوب الخطاب",
    ],
  },
];

/** Aliases pre-normalized once, longest first so "value proposition" can't
 *  win over "unique value proposition" on the same line. */
const NORMALIZED_ALIASES: { key: HeadingKey; alias: string }[] = HEADING_ALIASES.flatMap(({ key, patterns }) =>
  patterns.map((p) => ({ key, alias: normalizeArabic(p.toLowerCase()) }))
).sort((a, b) => b.alias.length - a.alias.length);

const COMBINED: { patterns: string[]; keys: HeadingKey[] }[] = [
  { patterns: ["vision & mission", "vision and mission", "vision, mission", "الرؤية والرسالة"], keys: ["vision", "mission"] },
  {
    patterns: ["target audience & personas", "target audience and personas", "الجمهور والشخصيات"],
    keys: ["targetAudienceSummary", "personas"],
  },
];

/**
 * Which field(s) a line is the heading for, or none.
 *
 * Exact match first, then a prefix match — "Brand Purpose Statement" and
 * "الرؤية الاستراتيجية" are the same heading as "Purpose" and "الرؤية" to a
 * reader. The prefix rule requires the alias to be most of the line, so a
 * sentence that merely opens with the word isn't mistaken for a heading.
 */
function matchHeading(raw: string): HeadingKey[] {
  const line = normalizeHeading(raw);
  if (!line || line.length > MAX_HEADING_LENGTH) return [];
  if (/[.!؟?]\s*\S/.test(line)) return []; // more than one sentence: prose

  for (const { patterns, keys } of COMBINED) {
    if (patterns.some((p) => normalizeArabic(p) === line)) return keys;
  }
  for (const { key, alias } of NORMALIZED_ALIASES) {
    if (line === alias) return [key];
  }
  for (const { key, alias } of NORMALIZED_ALIASES) {
    if (alias.length < 4) continue;
    if (!line.startsWith(alias + " ")) continue;
    // The alias has to carry the line, not just open it.
    if (alias.length / line.length >= 0.55) return [key];
  }
  return [];
}

/** Whether a line looks like a heading at all, regardless of whether we know it. */
function looksLikeHeading(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > MAX_HEADING_LENGTH) return false;
  if (/[.!؟?,،;؛]$/.test(trimmed)) return false;
  // A bullet is a list item by definition — "- Clarity" is a value in a list,
  // not a heading, and treating it as one cuts the list it belongs to in half.
  if (/^[•\-*–—]\s/.test(trimmed)) return false;
  if (/^#/.test(trimmed)) return true;
  if (/^[\d٠-٩]+[.)\-–]\s+\S/.test(trimmed)) return true;
  if (/:$/.test(trimmed)) return true;
  const words = trimmed.split(/\s+/);
  if (words.length > 7) return false;
  // Title Case or ALL CAPS in Latin; any short standalone line in Arabic.
  if (/[A-Za-z]/.test(trimmed)) return /^[A-Z]/.test(trimmed.replace(/^[^A-Za-z]+/, ""));
  return /[؀-ۿ]/.test(trimmed);
}

function joinParagraphs(lines: string[]): string {
  const paragraphs: string[] = [];
  let current: string[] = [];
  for (const l of lines) {
    if (l.trim() === "") {
      if (current.length) {
        paragraphs.push(current.join(" "));
        current = [];
      }
    } else {
      current.push(l.trim());
    }
  }
  if (current.length) paragraphs.push(current.join(" "));
  return paragraphs.join("\n\n");
}

export function stripBullet(raw: string): string {
  return raw
    .replace(/^[•\-*–—]\s*/, "")
    .replace(/^[\d٠-٩]+[.)]\s*/, "")
    .trim();
}

function parseListBody(lines: string[]): ParsedListItem[] {
  const items: ParsedListItem[] = [];
  for (const raw of lines) {
    const line = stripBullet(raw);
    if (!line) continue;
    const sep = /^(.{1,60}?)\s*[:：\-–—]\s*(.+)$/.exec(line);
    if (sep) items.push({ title: sep[1].trim(), description: sep[2].trim() });
    else items.push({ title: line, description: "" });
  }
  return items;
}

/**
 * A persona line carries three fields, in one of a few shapes:
 *
 *   Layla Haddad — Art Director: signs off every lockup.
 *   Omar Nasser (Studio Lead): owns the client relationship.
 *   Rana: reads the guideline once and never again.
 *
 * Parsed off the whole line rather than off a pre-split title, because
 * splitting on the first separator consumed the dash that separates the name
 * from the role and left every em-dash persona with no role at all.
 */
function parsePersonaBody(lines: string[]): ParsedPersona[] {
  const out: ParsedPersona[] = [];
  for (const raw of lines) {
    const line = stripBullet(raw);
    if (!line) continue;

    // Name (Role): description
    let m = /^(.{1,50}?)\s*[(（]\s*(.{1,50}?)\s*[)）]\s*[:：]?\s*(.*)$/.exec(line);
    if (m) {
      out.push({ name: m[1].trim(), role: m[2].trim(), description: m[3].trim() });
      continue;
    }
    // Name — Role: description
    m = /^(.{1,50}?)\s*[—–-]\s*(.{1,50}?)\s*[:：]\s*(.+)$/.exec(line);
    if (m) {
      out.push({ name: m[1].trim(), role: m[2].trim(), description: m[3].trim() });
      continue;
    }
    // Name — Role   (no description)
    m = /^(.{1,50}?)\s*[—–]\s*(.{1,60})$/.exec(line);
    if (m) {
      out.push({ name: m[1].trim(), role: m[2].trim(), description: "" });
      continue;
    }
    // Name: description
    m = /^(.{1,50}?)\s*[:：]\s*(.+)$/.exec(line);
    if (m) {
      out.push({ name: m[1].trim(), role: "", description: m[2].trim() });
      continue;
    }
    out.push({ name: line, role: "", description: "" });
  }
  return out;
}

const DO_MARKERS = /^(do|افعل|نعم)\s*[:：-]\s*/i;
const DONT_MARKERS = /^(don'?t|do not|avoid|لا تفعل|تجنب|لا)\s*[:：-]\s*/i;

/**
 * A voice matrix is three lines per trait, not one:
 *
 *   Plain
 *   Do: Set the Arabic first.
 *   Don't: Please be advised that…
 *
 * A trait with no do/don't pair under it is still worth keeping — the studio
 * can fill the examples in — so the name alone is enough to emit one.
 */
function parseVoiceBody(lines: string[]): ParsedVoiceTrait[] {
  const traits: ParsedVoiceTrait[] = [];
  let current: ParsedVoiceTrait | null = null;

  for (const raw of lines) {
    const line = stripBullet(raw);
    if (!line) continue;

    if (DO_MARKERS.test(line)) {
      if (current) current.doExample = line.replace(DO_MARKERS, "").trim();
      continue;
    }
    if (DONT_MARKERS.test(line)) {
      if (current) current.dontExample = line.replace(DONT_MARKERS, "").trim();
      continue;
    }
    // Anything else starts a new trait. "Plain — say it straight" keeps the
    // dash half as the do-example rather than throwing it away.
    const sep = /^(.{1,40}?)\s*[:：\-–—]\s*(.+)$/.exec(line);
    current = sep
      ? { trait: sep[1].trim(), doExample: sep[2].trim(), dontExample: "" }
      : { trait: line, doExample: "", dontExample: "" };
    traits.push(current);
  }
  return traits.filter((t) => t.trait);
}

/**
 * Scans raw extracted text for known strategy headings and returns whatever it
 * could confidently match. Fields with no matching heading (or an empty body
 * under that heading) are simply absent from the result — never filled with a
 * guess — and headings it saw but didn't recognise come back in `unmatched`.
 */
export function parseStrategyDocument(rawText: string): ParsedStrategy {
  const lines = rawText.split(/\r?\n/);
  const matches: { index: number; keys: HeadingKey[] }[] = [];
  const unmatched: string[] = [];

  lines.forEach((line, i) => {
    const keys = matchHeading(line);
    if (keys.length) matches.push({ index: i, keys });
    else if (looksLikeHeading(line)) unmatched.push(line.trim());
  });

  const result: ParsedStrategy = { headings: {}, unmatched: [] };

  /**
   * Where a matched section's body stops.
   *
   * Not simply "the next heading we recognised": the last recognised heading
   * in a document would then run to the end of the file and swallow every
   * unrelated section after it — which is how "Tone of voice" ended up
   * reporting a Sustainability chapter as two voice traits. Any heading ends
   * the section, known or not.
   *
   * The exception is a heading the section's own grammar owns. A voice matrix
   * is written as bare trait names followed by do/don't lines, and those names
   * look exactly like headings; one is part of the matrix when a do/don't line
   * follows it, and a foreign heading when one doesn't.
   */
  function bodyEnd(startLine: number, hardEnd: number, keys: HeadingKey[]): number {
    const ownsTraitNames = keys.includes("voiceTraits");
    for (let i = startLine; i < hardEnd; i++) {
      if (!looksLikeHeading(lines[i])) continue;
      if (ownsTraitNames) {
        const next = lines.slice(i + 1, hardEnd).find((l) => l.trim());
        if (next && (DO_MARKERS.test(stripBullet(next)) || DONT_MARKERS.test(stripBullet(next)))) continue;
      }
      return i;
    }
    return hardEnd;
  }

  const taken = new Set<number>();
  matches.forEach((m, mi) => {
    const start = m.index + 1;
    const nextMatched = mi + 1 < matches.length ? matches[mi + 1].index : lines.length;
    const end = bodyEnd(start, nextMatched, m.keys);
    const body = lines.slice(start, end);
    const nonEmpty = body.filter((l) => l.trim().length > 0);
    if (nonEmpty.length === 0) return;

    for (let i = m.index; i < end; i++) taken.add(i);

    const headingText = lines[m.index].trim();

    for (const key of m.keys) {
      if (key === "coreValues" || key === "competitors") {
        const list = parseListBody(nonEmpty).slice(0, MAX_LIST_ITEMS);
        if (list.length) {
          result[key] = list;
          result.headings[key] = headingText;
        }
      } else if (key === "personas") {
        const list = parsePersonaBody(nonEmpty).slice(0, MAX_LIST_ITEMS);
        if (list.length) {
          result.personas = list;
          result.headings.personas = headingText;
        }
      } else if (key === "voiceTraits") {
        const list = parseVoiceBody(nonEmpty).slice(0, MAX_LIST_ITEMS);
        if (list.length) {
          result.voiceTraits = list;
          result.headings.voiceTraits = headingText;
        }
      } else {
        const text = joinParagraphs(body).slice(0, MAX_TEXT_LENGTH).trim();
        if (text) {
          result[key] = text;
          result.headings[key] = headingText;
        }
      }
    }
  });

  // Everything else in the document, so it can still be placed by hand.
  const others: { title: string; lines: string[]; from: number }[] = [];
  let open = false;
  lines.forEach((line, i) => {
    if (taken.has(i)) {
      open = false;
    } else if (looksLikeHeading(line)) {
      others.push({ title: line.trim().replace(/^[\s#*_>]+/, "").replace(/^[\d٠-٩]+[.)\-–]\s+/, "").replace(/[*_:：\s]+$/, ""), lines: [], from: i });
      open = true;
    } else if (open) {
      others[others.length - 1].lines.push(line);
    } else if (line.trim()) {
      others.push({ title: "", lines: [line], from: i });
      open = true;
    }
  });
  result.others = others
    .map((o) => ({ title: o.title, text: o.lines.join("\n").trim(), at: Math.round((100 * o.from) / lines.length) }))
    .filter((o) => o.text);

  // Only report unrecognised headings the reader would actually wonder about:
  // drop anything that ended up inside a matched section's body anyway.
  const matchedLines = new Set(matches.map((m) => lines[m.index].trim()));
  result.unmatched = [...new Set(unmatched.filter((u) => !matchedLines.has(u)))].slice(0, 12);

  return result;
}

// ---- Generic document sectioning, for department instruction pages ----

export interface ParsedDocSection {
  heading: string;
  body: string;
}

/**
 * Splits any document into its headed sections, with no fixed vocabulary.
 *
 * The strategy parser above only recognises headings it has an alias for,
 * which is right when the target is a known set of fields. A department
 * handbook has no known fields — whatever headings it uses *are* the
 * structure — so this keeps them as written.
 */
export function parseDocumentSections(rawText: string, maxSections = 40): ParsedDocSection[] {
  const lines = rawText.split(/\r?\n/);
  const headingIdx: number[] = [];
  lines.forEach((l, i) => {
    if (looksLikeHeading(l)) headingIdx.push(i);
  });

  const sections: ParsedDocSection[] = [];

  // Text before the first heading is the document's own preamble.
  if (headingIdx.length === 0 || headingIdx[0] > 0) {
    const lead = joinParagraphs(lines.slice(0, headingIdx[0] ?? lines.length)).trim();
    if (lead) sections.push({ heading: "", body: lead });
  }

  headingIdx.forEach((idx, n) => {
    const end = n + 1 < headingIdx.length ? headingIdx[n + 1] : lines.length;
    const body = joinParagraphs(lines.slice(idx + 1, end)).trim();
    const heading = lines[idx]
      .trim()
      .replace(/^[\s#*_>•\-–—]+/, "")
      .replace(/[:：]\s*$/, "")
      .trim();
    // A heading with nothing under it is a stray line, not a section.
    if (heading && body) sections.push({ heading, body });
  });

  return sections.slice(0, maxSections);
}

async function extractTextFromDocx(file: File): Promise<string> {
  const mammoth = await import("mammoth");
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value;
}

async function extractTextFromPdf(file: File): Promise<string> {
  const pdfjsLib = await import("pdfjs-dist");
  // The unminified worker: patches/pdfjs-dist+*.patch fixes it so Arabic
  // ligatures (lam-alef: «لا», «الأول») keep their letters in reading order.
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.mjs",
    import.meta.url
  ).toString();

  const buffer = await file.arrayBuffer();
  const doc = await pdfjsLib.getDocument({ data: buffer }).promise;
  const lines: string[] = [];

  for (let pageNum = 1; pageNum <= doc.numPages; pageNum++) {
    const page = await doc.getPage(pageNum);
    const content = await page.getTextContent();
    const pieces: PdfPiece[] = [];
    for (const item of content.items) {
      if (!("str" in item)) continue;
      pieces.push({ str: item.str, x: item.transform[4], y: item.transform[5], width: item.width, height: item.height });
    }
    lines.push(...pdfLines(pieces), "");
  }

  return lines.join("\n");
}

/** One run of text on a PDF page, where pdfjs placed it. */
export interface PdfPiece {
  str: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

// Harakat, shadda, tanween and Quranic marks: drawn above or below a letter,
// so a PDF often places them as runs of their own, a little off the line.
const MARKS_ONLY = /^[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed]+$/;
const RTL_LETTER = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/g;
const LTR_LETTER = /[A-Za-z0-9\u00c0-\u024f]/g;

const count = (s: string, re: RegExp) => s.match(re)?.length ?? 0;
const MIRROR: Record<string, string> = { "(": ")", ")": "(", "[": "]", "]": "[", "{": "}", "}": "{", "<": ">", ">": "<", "«": "»", "»": "«" };
const MIRRORED = /[()[\]{}<>«»]/g;

/*
 * A page's runs as lines of text in reading order (16 Dec 2026). A PDF keeps
 * runs in the order it drew them, left to right, so an Arabic line read that
 * way comes out backwards (".أنا :افعل"), and a mark drawn above the line
 * started a line of its own. Here runs are grouped by height, ordered by
 * where they sit (right to left on an Arabic line, Latin words inside it
 * kept left to right), marks join the letter under them, and runs that
 * touch join without a space.
 */
export function pdfLines(pieces: PdfPiece[]): string[] {
  const rows: { y: number; runs: PdfPiece[]; marks: PdfPiece[] }[] = [];
  let row: (typeof rows)[number] | null = null;
  for (const piece of pieces) {
    const text = piece.str.trim();
    if (!text) continue;
    const mark = MARKS_ONLY.test(text);
    const tolerance = Math.max(2, piece.height * 0.4);
    if (!row || (!mark && Math.abs(piece.y - row.y) > tolerance)) {
      row = { y: piece.y, runs: [], marks: [] };
      rows.push(row);
    }
    if (mark) row.marks.push({ ...piece, str: text });
    else row.runs.push(piece);
  }
  return rows.map(lineText).filter(Boolean);
}

function lineText({ runs, marks }: { runs: PdfPiece[]; marks: PdfPiece[] }): string {
  if (!runs.length) return marks.map((m) => m.str).join("");
  // The line's direction: the script it starts and ends with when both
  // edges agree (an Arabic sentence with an English name in its middle),
  // else whichever has more letters.
  const all = runs.map((r) => r.str).join("");
  const script = (p: PdfPiece) => (count(p.str, RTL_LETTER) > count(p.str, LTR_LETTER) ? "rtl" : count(p.str, LTR_LETTER) ? "ltr" : "");
  const strong = [...runs].filter(script).sort((a, b) => a.x - b.x);
  const edges = strong.length ? [script(strong[0]), script(strong[strong.length - 1])] : [];
  const rtl = edges.length && edges[0] === edges[1] ? edges[0] === "rtl" : count(all, RTL_LETTER) > count(all, LTR_LETTER);
  const pieces = runs.map((r) => ({ ...r }));
  // A mark belongs to the run it sits over, after that run's letters.
  for (const m of marks) {
    // Of the runs under it (their edges can overlap), the one nearest it.
    const centre = m.x + m.width / 2;
    const distance = (p: PdfPiece) => Math.abs(p.x + p.width / 2 - centre);
    const under = pieces.filter((p) => centre >= p.x && centre <= p.x + p.width);
    const over = (under.length ? under : pieces).reduce((a, b) => (distance(b) < distance(a) ? b : a));
    over.str = over.str.replace(/\s+$/, "") + m.str;
  }
  const ordered = [...pieces].sort((a, b) => (rtl ? b.x + b.width - (a.x + a.width) : a.x - b.x));
  // Runs in the other direction (an English name on an Arabic line) read
  // the other way round among themselves.
  const other = (p: PdfPiece) => (rtl ? count(p.str, LTR_LETTER) > 0 && count(p.str, RTL_LETTER) === 0 : count(p.str, RTL_LETTER) > 0 && count(p.str, LTR_LETTER) === 0);
  for (let i = 0; i < ordered.length; ) {
    if (!other(ordered[i])) {
      i++;
      continue;
    }
    let j = i;
    while (j + 1 < ordered.length && (other(ordered[j + 1]) || (!count(ordered[j + 1].str, RTL_LETTER) && !count(ordered[j + 1].str, LTR_LETTER) && j + 2 < ordered.length && other(ordered[j + 2])))) j++;
    ordered.splice(i, j - i + 1, ...ordered.slice(i, j + 1).reverse());
    i = j + 1;
  }
  // A PDF draws an Arabic line's brackets and quotes mirrored («» as »«);
  // read in order, they face the right way again. Latin runs keep theirs.
  if (rtl) for (const p of ordered) if (!other(p)) p.str = p.str.replace(MIRRORED, (c) => MIRROR[c]);
  let line = "";
  ordered.forEach((p, i) => {
    if (i > 0) {
      const prev = ordered[i - 1];
      // Visual gap between the two runs, whichever way the line reads.
      const gap = prev.x < p.x ? p.x - (prev.x + prev.width) : prev.x - (p.x + p.width);
      const touching = gap < Math.max(1, Math.min(prev.height, p.height) * 0.12);
      if (!touching && !/\s$/.test(line) && !/^\s/.test(p.str)) line += " ";
    }
    line += p.str;
  });
  return line.replace(/[ \t]+/g, " ").trim();
}

/*
 * A PDF's text layer can carry characters that aren't text (QA 16 Dec 2026,
 * an Arabic PDF): NUL (U+0000) for a glyph the PDF gives no letter, other
 * control characters, and Arabic letters in their shaped "presentation
 * forms". The API refuses NUL, and shaped letters don't match the same words
 * typed normally, so the text is cleaned before anything reads it.
 */
const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\ufeff]/g;
const PRESENTATION = /[\ufb50-\ufdff\ufe70-\ufefe]+/g;
const UNREADABLE = /[\u0000\ufffd]/g;

/** Text with control characters removed and Arabic presentation forms read as letters. */
export function cleanDocumentText(text: string): string {
  return text.replace(CONTROL, "").replace(PRESENTATION, (m) => m.normalize("NFKC"));
}

/** The share (0-1) of a text's characters that had no letter: NUL or the replacement mark. */
export function unreadableShare(text: string): number {
  const visible = text.replace(/\s/g, "").length;
  return visible ? (text.match(UNREADABLE)?.length ?? 0) / visible : 0;
}

/** Thrown when a file's type isn't one these readers take. */
export class UnsupportedFileError extends Error {}

/**
 * Reads a .docx, .pdf, .md or .txt File into clean plain text, entirely
 * client-side, with how much of it had no readable letter (a PDF whose
 * fonts carry no text mapping).
 */
export async function extractDocument(file: File): Promise<{ text: string; unreadable: number }> {
  const name = file.name.toLowerCase();
  let raw: string;
  if (name.endsWith(".pdf") || file.type === "application/pdf") {
    raw = await extractTextFromPdf(file);
  } else if (
    name.endsWith(".docx") ||
    file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    raw = await extractTextFromDocx(file);
  } else if (name.endsWith(".txt") || name.endsWith(".md") || file.type.startsWith("text/")) {
    raw = await file.text();
  } else {
    throw new UnsupportedFileError("Unsupported file type — upload a .docx, .pdf, .md or .txt file.");
  }
  return { text: cleanDocumentText(raw).replace(/\ufffd/g, ""), unreadable: unreadableShare(raw) };
}

/** Reads a .docx, .pdf, .md or .txt File into clean plain text, entirely client-side. */
export async function extractText(file: File): Promise<string> {
  return (await extractDocument(file)).text;
}
