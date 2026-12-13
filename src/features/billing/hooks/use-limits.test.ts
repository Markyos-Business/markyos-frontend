import { describe, expect, it } from "vitest";
import type { Account, Workspace } from "@/types";
import type { Plans } from "../types";
import { editorSeats, limitsFor } from "./use-limits";

const plans = (freeRulesApply = true): Plans => ({
  currency: "usd",
  interval: "month",
  perBrand: true,
  free: { brands: 1, editors: 0 },
  freeRulesApply,
  types: {
    studio: { monthly: 2900, limits: { brands: null, editors: null } },
    freelancer: { monthly: 1900, limits: { brands: 3, editors: 0 } },
    company: { monthly: 9900, limits: { brands: 1, editors: null } },
  },
});
const account = (extra: Partial<Account> = {}): Account => ({
  id: "a1",
  name: "Nour Haddad",
  email: "nour@studio.com",
  password: "",
  passwordUpdatedAt: null,
  createdAt: 0,
  lastLoginAt: null,
  adminLang: null,
  accountType: "studio",
  ...extra,
});
const brand = (plan: "free" | "subscription" | "trial") => ({ billing: { plan } }) as Pick<Workspace, "billing">;

describe("limitsFor", () => {
  it("reads each type's limits from the plans", () => {
    expect(limitsFor(plans(), account({ accountType: "freelancer" })).type).toEqual({ brands: 3, editors: 0 });
    expect(limitsFor(plans(), account({ accountType: "company" })).type).toEqual({ brands: 1, editors: null });
  });

  it("limits nothing until the plans arrive, and nothing for an admin", () => {
    const none = { brands: null, editors: null };
    expect(limitsFor(null, account()).type).toEqual(none);
    const admin = limitsFor(plans(), account({ isAdmin: true, accountType: "freelancer" }));
    expect(admin.type).toEqual(none);
    expect(admin.freeBrands).toBeNull();
    expect(admin.editorsOn(brand("free"))).toBeNull();
  });

  it("allows one brand without a plan, and no editors on it", () => {
    const limits = limitsFor(plans(), account());
    expect(limits.freeBrands).toBe(1);
    expect(limits.editorsOn(brand("free"))).toBe(0);
    expect(limits.editorsOn(brand("subscription"))).toBeNull();
  });

  it("drops the Free rules where the server lifts them (staging switch)", () => {
    const limits = limitsFor(plans(false), account());
    expect(limits.freeBrands).toBeNull();
    expect(limits.editorsOn(brand("free"))).toBeNull();
  });

  it("gives a trial brand its plan's seats, as the server does (the trial is the full plan)", () => {
    const limits = limitsFor(plans(), account());
    expect(limits.editorsOn(brand("trial"))).toBe(limits.editorsOn(brand("subscription")));
    expect(limits.editorsOn(brand("free"))).toBe(0);
  });

  it("counts seats across the account only where the plan covers it", () => {
    expect(limitsFor(plans(), account()).seatsAcrossAccount).toBe(false); // an older server
    const v52 = plans();
    v52.types.studio = { ...v52.types.studio, scope: "account" };
    expect(limitsFor(v52, account()).seatsAcrossAccount).toBe(true);
  });

  it("adds what the server says the add-ons give (pricing v5.2)", () => {
    const v52 = plans();
    v52.types.studio = { ...v52.types.studio, scope: "account", limits: { brands: 10, editors: 4 } };
    const withRoom = { billing: { plan: "subscription", addons: { brands: 5, editors: 2 } } } as Pick<Workspace, "billing">;
    const studio = limitsFor(v52, account(), [brand("subscription"), withRoom]);
    expect(studio.type).toEqual({ brands: 15, editors: 6 });
    expect(studio.editorsOn(brand("subscription"))).toBe(6);
    // Company: a brand's editor add-on counts on that brand alone.
    v52.types.company = { ...v52.types.company, scope: "brand", limits: { brands: 1, editors: 5 } };
    const company = limitsFor(v52, account({ accountType: "company" }), [withRoom]);
    expect(company.type.editors).toBe(5);
    expect(company.editorsOn(withRoom)).toBe(7);
    expect(company.editorsOn(brand("subscription"))).toBe(5);
  });
});

describe("Company Free", () => {
  it("takes one editor on a brand without a plan, builders none", () => {
    const v52 = plans();
    v52.free = { ...v52.free, editorsByType: { company: 1 } };
    v52.types.company = { ...v52.types.company, limits: { brands: 1, editors: 5 } };
    expect(limitsFor(v52, account({ accountType: "company" })).editorsOn(brand("free"))).toBe(1);
    expect(limitsFor(v52, account({ accountType: "company" })).editorsOn(brand("subscription"))).toBe(5);
    expect(limitsFor(v52, account()).editorsOn(brand("free"))).toBe(0);
  });
});

describe("editorSeats", () => {
  const ws = (...team: [string, string][]) => ({ team: team.map(([email, role], i) => ({ id: String(i), name: "", email, role })) }) as unknown as Pick<Workspace, "team">;
  it("counts a person once across brands, and not the owner", () => {
    const seats = editorSeats([ws(["e@x.com", "editor"], ["o@x.com", "editor"]), ws(["E@x.com ", "editor"], ["v@x.com", "viewer"])], "o@x.com");
    expect([...seats]).toEqual(["e@x.com"]);
  });
});
