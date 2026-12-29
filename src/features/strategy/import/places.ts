/**
 * Where the parts of a document that no built-in field takes go (ticket 28
 * Dec 2026): a section of the brand's own the reader proposes, or a part it
 * couldn't place, which the person sends to a new section, one of the brand's
 * sections, a text field or a list (values, personas, competitors). What is
 * already written there is always kept: the
 * new text goes after it.
 */
import { richToPlainText, toRichHtml, type SelectOption } from "@/components/ui";
import { customIn, customSectionsOf } from "@/features/guideline-site";
import { stripBullet } from "@/lib/docParse";
import type { BrandStrategy, CustomSection, StrategyTextField } from "@/types";
import { FIELD_LABEL, GROUP_LABEL, TEXT_FIELDS, type StrategyProposal } from "./proposal";

/** The server's own limits (apps/brands/strategy_sections.py). */
export const MAX_SECTIONS = 30;
const MAX_TITLE = 120;
const MAX_BODY = 20_000;

/** "none", "new", "section.<id>", "text.<field>" or "list.<list>"; "" while nothing is chosen. */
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
    ...PLACE_LISTS.map((l) => ({ value: `list.${l}`, label: GROUP_LABEL[l][lang], group: isAr ? "القوائم" : "Lists" })),
  ];
}

export const PLACE_LISTS = ["coreValues", "personas", "competitors"] as const;
export type PlaceList = (typeof PLACE_LISTS)[number];
export type PlacedItem = { list: PlaceList; lang: "en" | "ar"; name: string; role: string; text: string };

const NAME_WORDS = 6;
const firstWords = (text: string) => text.split(/\s+/).slice(0, NAME_WORDS).join(" ");
const isName = (text: string) => text.length <= 60 && text.split(/\s+/).length <= NAME_WORDS;

/** One line of a list as an item ("Care: we greet every guest", "Sara, engineer, 31: …"), or null when it reads as prose. */
function lineItem(raw: string, list: PlaceList): Pick<PlacedItem, "name" | "role" | "text"> | null {
  const line = stripBullet(raw);
  const colon = /^(.{1,80}?)\s*[:：]\s*(.+)$/.exec(line);
  const dash = /^(.{1,60}?)\s+[-–—]\s+(.+)$/.exec(colon ? colon[1] : line);
  if (list === "personas") {
    const comma = /^(.{1,40}?)\s*(?:[،,]|\(|（)\s*(.+?)[)）]?$/.exec(colon?.[1] ?? "");
    const who = colon ? (dash ?? comma) : null;
    if (who && isName(who[1])) return { name: who[1], role: who[2], text: colon![2] };
  }
  const pair = colon && isName(colon[1]) ? colon : dash && isName(dash[1]) && !colon ? dash : null;
  if (pair) return { name: pair[1], role: "", text: pair[2] };
  // A bare name is an item only as a bullet of its own.
  return line !== raw.trim() && isName(line) && !/[.!?؟]$/.test(line) ? { name: line, role: "", text: "" } : null;
}

/** A part as items of a list: one per line when every line names one, otherwise one item under the part's heading. */
export function itemsOf(piece: Piece, list: PlaceList): PlacedItem[] {
  const lines = piece.text.split("\n").filter((l) => l.trim());
  const items = lines.map((l) => lineItem(l, list));
  const each = items.every((x) => x !== null) ? items : [{ name: piece.title || firstWords(piece.text), role: "", text: piece.text }];
  return each.map((x) => ({ ...x, list, lang: piece.lang }));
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
  items: PlacedItem[];
  /** Why the server wouldn't take it. */
  problem: { kind: "sections"; over: number } | { kind: "long"; title: string } | null;
};

/** What the chosen places come to. `replaced` holds the text fields this same save sets; `internal`, the parts whose new section stays with the team. */
export function planPlaces(pieces: Piece[], places: Record<string, Place>, s: BrandStrategy, replaced: Record<string, string> = {}, internal: ReadonlySet<string> = new Set()): PlacePlan {
  const plan: PlacePlan = { added: [], changed: {}, texts: [], items: [], problem: null };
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
    } else if (kind === "list") {
      plan.items.push(...itemsOf(piece, ref as PlaceList));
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
      const title = (piece.title || firstWords(piece.text)).slice(0, MAX_TITLE);
      plan.added.push({ ...(ar ? { title: "", titleAr: title, body: "", bodyAr: piece.text } : { title, body: piece.text }), ...(internal.has(piece.id) ? { internal: true } : {}) });
      if (piece.text.length > MAX_BODY) plan.problem ??= { kind: "long", title };
    }
  }
  plan.texts = [...texts.values()];
  const over = own.length + plan.added.length - MAX_SECTIONS;
  if (plan.added.length && over > 0) plan.problem = { kind: "sections", over };
  return plan;
}

/** An item in the Strategy's shape; its name also fills the main slot, which every list shows. */
function stored({ list, lang, name, role, text }: PlacedItem) {
  const ar = lang === "ar";
  const detail = list === "competitors" ? "notes" : "description";
  const label = list === "coreValues" ? "title" : "name";
  return {
    [label]: name,
    [detail]: ar ? "" : text,
    ...(list === "personas" ? { role: ar ? "" : role } : {}),
    ...(list === "competitors" ? { cells: {} } : {}),
    ...(ar ? { [`${label}Ar`]: name, ...(text ? { [`${detail}Ar`]: text } : {}), ...(role ? { roleAr: role } : {}) } : {}),
  };
}

/** Whether a list holds this very item, name and text alike. */
const holdsItem = (list: unknown, item: PlacedItem) =>
  Array.isArray(list) && list.some((x) => Object.entries(stored(item)).every(([k, v]) => typeof v !== "string" || (x[k] ?? "") === v));

export type PlaceActions = {
  addToStrategy: (wsId: string, additions: Record<string, unknown>) => void;
  addCoreValue: (wsId: string, value: { title: string; description: string; titleAr?: string; descriptionAr?: string }) => void;
  setStrategyText: (wsId: string, field: StrategyTextField, value: string, lang?: "en" | "ar") => void;
  addCustomSection: (wsId: string, section: Omit<CustomSection, "id">) => string;
  updateCustomSection: (wsId: string, sectionId: string, patch: Partial<Omit<CustomSection, "id">>) => void;
};

/** Carries out the plan. Returns a check that the server's copy of the Strategy holds all of it. */
export function applyPlaces(plan: PlacePlan, wsId: string, a: PlaceActions, current: BrandStrategy): (saved: Record<string, unknown>) => boolean {
  for (const t of plan.texts) a.setStrategyText(wsId, t.field, t.value, t.lang);
  for (const [id, patch] of Object.entries(plan.changed)) a.updateCustomSection(wsId, id, patch);
  // An item an earlier try already added isn't added again.
  const fresh = plan.items.filter((x) => !holdsItem(current[x.list], x));
  for (const x of fresh.filter((i) => i.list === "coreValues")) a.addCoreValue(wsId, stored(x) as { title: string; description: string });
  const [personas, competitors] = (["personas", "competitors"] as const).map((l) => fresh.filter((x) => x.list === l).map(stored));
  if (personas.length || competitors.length) a.addToStrategy(wsId, { personas, competitors });
  const ids = plan.added.map((section) => a.addCustomSection(wsId, section));
  return (saved) => {
    const list = Array.isArray(saved.customSections) ? (saved.customSections as CustomSection[]) : [];
    return (
      plan.items.every((x) => holdsItem(saved[x.list], x)) &&
      ids.every((id) => list.some((c) => c.id === id)) &&
      Object.entries(plan.changed).every(([id, patch]) => {
        const c = list.find((x) => x.id === id);
        return c && Object.entries(patch).every(([k, v]) => c[k as "body"] === v);
      }) &&
      plan.texts.every((t) => saved[t.lang === "ar" ? `${t.field}Ar` : t.field] === t.value)
    );
  };
}
