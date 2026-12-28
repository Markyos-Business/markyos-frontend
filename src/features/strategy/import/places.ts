/**
 * Where the parts of a document that no built-in field takes go (ticket 28
 * Dec 2026): a section of the brand's own the reader proposes, or a part it
 * couldn't place, which the person sends to a new section, one of the brand's
 * sections or a text field. What is already written there is always kept: the
 * new text goes after it.
 */
import { richToPlainText, toRichHtml, type SelectOption } from "@/components/ui";
import { customIn, customSectionsOf } from "@/features/guideline-site";
import type { BrandStrategy, CustomSection, StrategyTextField } from "@/types";
import { FIELD_LABEL, TEXT_FIELDS, type StrategyProposal } from "./proposal";

/** The server's own limits (apps/brands/strategy_sections.py). */
export const MAX_SECTIONS = 30;
const MAX_TITLE = 120;
const MAX_BODY = 20_000;

/** "none", "new", "section.<id>" or "text.<field>"; "" while nothing is chosen. */
export type Place = string;

export type Piece = {
  id: string;
  title: string;
  text: string;
  lang: "en" | "ar";
  /** Where in the document it is (0-100), for a part the reader left out. */
  at?: number;
  /** Proposed by the reader as a section, or left for the person to place. */
  proposed: boolean;
};

const isArabic = (text: string) => (text.match(/[\u0600-\u06ff]/g) ?? []).length * 2 > (text.match(/\p{L}/gu) ?? []).length;
const plain = (text: string) => richToPlainText(text).replace(/\s+/g, " ").trim().toLowerCase();
const contains = (body: string, text: string) => plain(body).includes(plain(text));

export function piecesOf(p: StrategyProposal): Piece[] {
  return [
    ...(p.customSections ?? []).map((c, i) => ({
      id: `customSections.${i}`,
      title: c.titleAr || c.title,
      text: c.bodyAr || c.body,
      lang: c.bodyAr ? ("ar" as const) : ("en" as const),
      proposed: true,
    })),
    ...(p.notPlaced ?? []).map((n, i) => {
      const text = n.text ?? n.excerpt;
      return { id: `notPlaced.${i}`, title: n.title ?? "", text, lang: isArabic(text) ? ("ar" as const) : ("en" as const), at: n.at, proposed: false };
    }),
  ];
}

/** The brand's own section with this name, in either language. */
function sameName(piece: Piece, s: BrandStrategy): CustomSection | undefined {
  const name = plain(piece.title);
  return name ? customSectionsOf(s).find((c) => [c.title, c.titleAr ?? ""].some((t) => plain(t) === name)) : undefined;
}

/** Whether the brand's section of the same name already says this. */
export function alreadyThere(piece: Piece, s: BrandStrategy): boolean {
  const section = sameName(piece, s);
  return Boolean(section && contains((piece.lang === "ar" ? section.bodyAr : section.body) ?? "", piece.text));
}

/** Where a proposed section goes unless the person says otherwise; a part the reader left out waits for them. */
export function firstPlace(piece: Piece, s: BrandStrategy): Place {
  if (!piece.proposed) return "";
  if (alreadyThere(piece, s)) return "none";
  const section = sameName(piece, s);
  return section ? `section.${section.id}` : "new";
}

export function placeOptions(s: BrandStrategy, isAr: boolean): SelectOption[] {
  const lang = isAr ? "ar" : "en";
  const own = isAr ? "أقسامك" : "Your sections";
  const fields = isAr ? "الحقول النصية" : "Text fields";
  return [
    { value: "new", label: isAr ? "قسم جديد" : "New section" },
    ...customSectionsOf(s).map((c) => ({ value: `section.${c.id}`, label: customIn(c, lang).title || (isAr ? "قسم بلا اسم" : "Untitled section"), group: own })),
    ...TEXT_FIELDS.map((f) => ({ value: `text.${f}`, label: FIELD_LABEL[f][lang], group: fields })),
  ];
}

const isPlaced = (place: Place | undefined) => Boolean(place && place !== "none");
export const placedCount = (pieces: Piece[], places: Record<string, Place>) => pieces.filter((p) => isPlaced(places[p.id])).length;

/** `add` after what is there, which keeps its formatting. */
function after(now: string, add: string): string {
  if (!richToPlainText(now).trim()) return add;
  if (contains(now, add)) return now;
  // Plain text stays plain; otherwise both become paragraphs.
  return richToPlainText(now) === now ? `${now.trimEnd()}\n\n${add}` : toRichHtml(now) + toRichHtml(add);
}

export type PlacePlan = {
  added: Omit<CustomSection, "id">[];
  /** The brand's own sections that get more text, by id. */
  changed: Record<string, Partial<Pick<CustomSection, "body" | "bodyAr">>>;
  texts: { field: StrategyTextField; lang: "en" | "ar"; value: string }[];
  /** Why the server wouldn't take it. */
  problem: { kind: "sections"; over: number } | { kind: "long"; title: string } | null;
};

/** What the chosen places come to. `replaced` holds the text fields this same save sets. */
export function planPlaces(pieces: Piece[], places: Record<string, Place>, s: BrandStrategy, replaced: Record<string, string> = {}): PlacePlan {
  const plan: PlacePlan = { added: [], changed: {}, texts: [], problem: null };
  const own = customSectionsOf(s);
  const texts = new Map<string, PlacePlan["texts"][number]>();
  for (const piece of pieces) {
    const place = places[piece.id];
    if (!isPlaced(place)) continue;
    const ar = piece.lang === "ar";
    const [kind, ref] = [place.split(".")[0], place.slice(place.indexOf(".") + 1)];
    const section = kind === "section" ? own.find((c) => c.id === ref) : undefined;
    if (kind === "text") {
      const field = ref as StrategyTextField;
      const key = ar ? `${field}Ar` : field;
      const now = texts.get(key)?.value ?? replaced[key] ?? (s as unknown as Record<string, string | undefined>)[key] ?? "";
      texts.set(key, { field, lang: piece.lang, value: after(now, piece.text) });
    } else if (section) {
      const key = ar ? "bodyAr" : "body";
      const change = (plan.changed[section.id] ??= {});
      change[key] = after(change[key] ?? section[key] ?? "", piece.text);
      if (change[key]!.length > MAX_BODY) plan.problem ??= { kind: "long", title: customIn(section, piece.lang).title };
    } else if (alreadyThere(piece, s)) {
      // Added by an earlier try whose save is still on its way: not twice.
      plan.changed[sameName(piece, s)!.id] ??= {};
    } else {
      // A part with no heading is named by its first words, to rename later.
      const title = (piece.title || piece.text.split(/\s+/).slice(0, 6).join(" ")).slice(0, MAX_TITLE);
      plan.added.push(ar ? { title: "", titleAr: title, body: "", bodyAr: piece.text } : { title, body: piece.text });
      if (piece.text.length > MAX_BODY) plan.problem ??= { kind: "long", title };
    }
  }
  plan.texts = [...texts.values()];
  const over = own.length + plan.added.length - MAX_SECTIONS;
  if (plan.added.length && over > 0) plan.problem = { kind: "sections", over };
  return plan;
}

export type PlaceActions = {
  setStrategyText: (wsId: string, field: StrategyTextField, value: string, lang?: "en" | "ar") => void;
  addCustomSection: (wsId: string, section: Omit<CustomSection, "id">) => string;
  updateCustomSection: (wsId: string, sectionId: string, patch: Partial<Omit<CustomSection, "id">>) => void;
};

/** Carries out the plan. Returns a check that the server's copy of the Strategy holds all of it. */
export function applyPlaces(plan: PlacePlan, wsId: string, a: PlaceActions): (saved: Record<string, unknown>) => boolean {
  for (const t of plan.texts) a.setStrategyText(wsId, t.field, t.value, t.lang);
  for (const [id, patch] of Object.entries(plan.changed)) a.updateCustomSection(wsId, id, patch);
  const ids = plan.added.map((section) => a.addCustomSection(wsId, section));
  return (saved) => {
    const list = Array.isArray(saved.customSections) ? (saved.customSections as CustomSection[]) : [];
    return (
      ids.every((id) => list.some((c) => c.id === id)) &&
      Object.entries(plan.changed).every(([id, patch]) => {
        const c = list.find((x) => x.id === id);
        return c && Object.entries(patch).every(([k, v]) => c[k as "body"] === v);
      }) &&
      plan.texts.every((t) => saved[t.lang === "ar" ? `${t.field}Ar` : t.field] === t.value)
    );
  };
}
