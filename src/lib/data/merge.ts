/**
 * A three-way merge of a brand document, for a save that lost a race.
 *
 * Two tabs edit one brand; the second to save gets a 409 with the server's
 * copy. Taking that copy whole threw away everything the second tab had
 * typed, even when the two had touched different things (a card each on one
 * moodboard). Against the version both started from (`base`), each change is
 * kept from whichever side made it. Only a value both sides changed, to
 * different results, is decided for the server's side (`theirs`), and its
 * path is reported so the person can be told.
 *
 * Plain objects merge key by key. Lists whose items all carry an `id` merge
 * item by item (an item one side removed and the other left alone is
 * removed; items one side added are kept, after the server's order). Any
 * other value is one unit.
 */

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
type Obj = { [key: string]: Json };
type Keyed = Obj & { id: string | number };

export type MergeResult<T> = { value: T; conflicts: string[] };

const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const isKeyedList = (v: unknown): v is Keyed[] =>
  Array.isArray(v) && v.every((item) => isObj(item) && (typeof item.id === "string" || typeof item.id === "number"));

function same(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  return JSON.stringify(a) === JSON.stringify(b);
}

/** Absent and `undefined` are one thing here: a key JSON would drop. */
const MISSING = Symbol("missing");
type Slot = Json | typeof MISSING;

function mergeAt(base: Slot, ours: Slot, theirs: Slot, path: string, conflicts: string[]): Slot {
  if (same(ours, theirs)) return theirs;
  if (same(ours, base)) return theirs;
  if (same(theirs, base)) return ours;

  if (isObj(base) && isObj(ours) && isObj(theirs)) return mergeObjects(base, ours, theirs, path, conflicts);
  if (isKeyedList(base) && isKeyedList(ours) && isKeyedList(theirs)) return mergeLists(base, ours, theirs, path, conflicts);
  // A value that didn't exist at the base, added differently by each side, is
  // still one value: merge its insides when both are records.
  if (base === MISSING && isObj(ours) && isObj(theirs)) return mergeObjects({}, ours, theirs, path, conflicts);

  conflicts.push(path || "(document)");
  return theirs;
}

function mergeObjects(base: Obj, ours: Obj, theirs: Obj, path: string, conflicts: string[]): Obj {
  const out: Obj = {};
  const keys = new Set([...Object.keys(theirs), ...Object.keys(ours), ...Object.keys(base)]);
  for (const key of keys) {
    const slot = (o: Obj): Slot => (key in o && o[key] !== undefined ? o[key] : MISSING);
    const merged = mergeAt(slot(base), slot(ours), slot(theirs), path ? `${path}.${key}` : key, conflicts);
    if (merged !== MISSING) out[key] = merged;
  }
  return out;
}

function mergeLists(base: Keyed[], ours: Keyed[], theirs: Keyed[], path: string, conflicts: string[]): Keyed[] {
  const byId = (list: Keyed[]) => new Map(list.map((item) => [String(item.id), item]));
  const b = byId(base);
  const o = byId(ours);
  const t = byId(theirs);
  // The server's order, then what only this tab added, in this tab's order.
  const order = [...theirs.map((i) => String(i.id)), ...ours.map((i) => String(i.id)).filter((id) => !t.has(id))];
  const out: Keyed[] = [];
  for (const id of order) {
    const merged = mergeAt(b.get(id) ?? MISSING, o.get(id) ?? MISSING, t.get(id) ?? MISSING, `${path}[${id}]`, conflicts);
    if (merged !== MISSING) out.push(merged as Keyed);
  }
  return out;
}

export function mergeDocuments<T>(base: T, ours: T, theirs: T): MergeResult<T> {
  const conflicts: string[] = [];
  const value = mergeAt(base as Json, ours as Json, theirs as Json, "", conflicts);
  return { value: (value === MISSING ? theirs : value) as T, conflicts };
}
