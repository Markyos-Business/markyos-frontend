import { describe, expect, it } from "vitest";
import { mergeDocuments } from "./merge";

describe("mergeDocuments", () => {
  it("keeps a change from each side when they touch different keys", () => {
    const base = { name: "Zylen", tagline: "", strategy: { purpose: "" } };
    const ours = { ...base, tagline: "At home" };
    const theirs = { ...base, strategy: { purpose: "Why" } };
    expect(mergeDocuments(base, ours, theirs)).toEqual({
      value: { name: "Zylen", tagline: "At home", strategy: { purpose: "Why" } },
      conflicts: [],
    });
  });

  it("merges list items by id: each side's edit, add and remove", () => {
    const base = { cards: [{ id: "a", x: 1 }, { id: "b", x: 1 }, { id: "c", x: 1 }] };
    const ours = { cards: [{ id: "a", x: 2 }, { id: "b", x: 1 }, { id: "c", x: 1 }, { id: "d", x: 1 }] };
    const theirs = { cards: [{ id: "a", x: 1 }, { id: "b", x: 5 }, { id: "e", x: 1 }] };
    const { value, conflicts } = mergeDocuments(base, ours, theirs);
    expect(conflicts).toEqual([]);
    expect(value.cards).toEqual([
      { id: "a", x: 2 },
      { id: "b", x: 5 },
      { id: "e", x: 1 },
      { id: "d", x: 1 },
    ]);
  });

  it("gives a value both sides changed to the server, and names it", () => {
    const base = { boards: [{ id: "m1", title: "Old" }] };
    const ours = { boards: [{ id: "m1", title: "Mine" }] };
    const theirs = { boards: [{ id: "m1", title: "Theirs" }] };
    const { value, conflicts } = mergeDocuments(base, ours, theirs);
    expect(value.boards[0].title).toBe("Theirs");
    expect(conflicts).toEqual(["boards[m1].title"]);
  });

  it("removes a key one side deleted and the other left alone", () => {
    const base: Record<string, number> = { a: 1, b: 2 };
    const ours: Record<string, number> = { a: 1 };
    const theirs: Record<string, number> = { a: 1, b: 2, c: 3 };
    expect(mergeDocuments(base, ours, theirs).value).toEqual({ a: 1, c: 3 });
  });

  it("treats lists without ids as one value", () => {
    const base = { tags: ["x"] };
    const { value, conflicts } = mergeDocuments(base, { tags: ["x", "y"] }, { tags: ["z"] });
    expect(value.tags).toEqual(["z"]);
    expect(conflicts).toEqual(["tags"]);
  });
});
