import { describe, expect, it } from "vitest";
import type { Workspace } from "@/types";
import { DELETE_BLOCKERS } from "./api/deletion.api";
import { deleteBlock, deleteConsequences } from "./delete-brand-copy";

const NOW = Date.UTC(2026, 11, 27);
const LATER = Date.UTC(2027, 0, 20);
const brand = (billing: Partial<Workspace["billing"]>, extra: Partial<Workspace> = {}) =>
  ({ name: "Noon", slug: "noon", team: [], ownerAccountType: "studio", billing: { plan: "subscription", currentPeriodEnd: LATER, ...billing }, ...extra }) as unknown as Workspace;
const lost = (ws: Workspace) => deleteConsequences(ws, false, NOW).some((line) => line.startsWith("The time left on its plan"));

describe("deleteBlock", () => {
  it("says what to do for every reason the server gives, in both languages", () => {
    for (const blocker of DELETE_BLOCKERS)
      for (const isAr of [false, true]) {
        const block = deleteBlock(blocker, { name: "Noon", slug: "noon" }, isAr);
        expect(block.body).toContain("Noon");
        expect(/[\u0600-\u06ff]/.test(block.title)).toBe(isAr);
      }
  });

  it("opens the cancel only when there is one to open", () => {
    const cancels = DELETE_BLOCKERS.filter((b) => deleteBlock(b, { name: "Noon", slug: "noon" }, false).href.includes("cancel=1"));
    expect(cancels).toEqual(["cancel_plan"]);
  });
});

describe("deleteConsequences", () => {
  it("names the paid time only when it is this brand's and is lost", () => {
    expect(lost(brand({ scope: "brand" }))).toBe(true);
    expect(lost(brand({ scope: "account" }))).toBe(false);
    expect(lost(brand({ scope: "brand", coveredBy: { accountType: "studio", interval: "month" } }))).toBe(false);
    expect(lost(brand({ scope: "brand", currentPeriodEnd: NOW - 1 }))).toBe(false);
    expect(lost(brand({ plan: "free", scope: "brand" }))).toBe(false);
  });

  it("counts who loses access, and warns a company about its packs", () => {
    const team = [{ role: "owner" }, { role: "editor" }, { role: "viewer" }] as Workspace["team"];
    expect(deleteConsequences(brand({}, { team }), false, NOW).join()).toContain("2");
    expect(deleteConsequences(brand({}, { team }), true, NOW).join()).toContain("شخصان");
    const packs = (type: string) => deleteConsequences(brand({}, { ownerAccountType: type } as Partial<Workspace>), false, NOW).some((l) => l.includes("AI pack"));
    expect([packs("company"), packs("studio")]).toEqual([true, false]);
  });
});
