import { describe, expect, it } from "vitest";
import { accountCapabilities, COMPANY_TEMPLATES } from "./accountExperience";
import { accountNavigation } from "./accountNavigation";
import { canOpenBrandPage } from "./brandNavigation";
import { memberRolesFor } from "@/features/people/constants";
import { attentionHref } from "@/features/overview/logic";

/*
 * A company brand has no builder's tools (plan limits v5.2): no Discovery,
 * call notes or analysis, only the Leadership alignment questionnaire, no
 * client role. The server refuses them too; these are what the app shows.
 */
const slug = "acme";

describe("company brands", () => {
  it("lose Discovery, call notes and the analysis, and keep their questionnaires page", () => {
    for (const section of ["discovery", "discovery/calls/new", "analysis", "brief"])
      expect(canOpenBrandPage("owner", `/w/${slug}/${section}`, slug, "company")).toBe(false);
    for (const section of ["forms", "forms/new", "forms/f1/answers", "overview", "strategy"])
      expect(canOpenBrandPage("owner", `/w/${slug}/${section}`, slug, "company")).toBe(true);
  });

  it("leave studio and freelancer brands as they were", () => {
    for (const type of ["studio", "freelancer"] as const)
      for (const section of ["discovery", "analysis", "brief", "forms"]) expect(canOpenBrandPage("owner", `/w/${slug}/${section}`, slug, type)).toBe(true);
  });

  it("keep only Leadership alignment among the templates", () => {
    expect(COMPANY_TEMPLATES).toEqual(["leadership"]);
    expect(accountCapabilities("company")).toMatchObject({ discovery: false, clientRole: false });
    expect(accountCapabilities("studio")).toMatchObject({ discovery: true, clientRole: true });
  });

  it("have no Questionnaires in the account menu", () => {
    const hrefs = (type: "company" | "studio") => accountNavigation(type, true).map((i) => i.href);
    expect(hrefs("company")).not.toContain("/forms");
    expect(hrefs("studio")).toContain("/forms");
  });

  it("can't give the client role, but a client already on a brand still shows", () => {
    expect(memberRolesFor("company")).toEqual(["editor", "viewer"]);
    expect(memberRolesFor("company", "client")).toEqual(["editor", "viewer", "client"]);
    expect(memberRolesFor("studio")).toEqual(["editor", "viewer", "client"]);
  });

  it("open an answered questionnaire on its answers, not on Discovery", () => {
    const item = { type: "form_answered" as const, at: null, ref: "f1" };
    expect(attentionHref(slug, item, false)).toBe(`/w/${slug}/forms/f1/answers`);
    expect(attentionHref(slug, item)).toBe(`/w/${slug}/discovery`);
  });
});

describe("Company-only AI tools", () => {
  it("leaves a builder's brand only the local checkers", async () => {
    const { complianceTabsFor } = await import("@/features/compliance/constants");
    expect(complianceTabsFor(false).map((t) => t.key)).toEqual(["colors", "copy"]);
    expect(complianceTabsFor(true).map((t) => t.key)).toEqual(["colors", "copy", "tone", "ask"]);
  });
});

describe("The studio role", () => {
  it("a company gives one studio and no client; a builder the reverse", async () => {
    const { rolesFor } = await import("@/features/team/constants");
    const member = (role: "editor" | "studio" | "client") => ({ id: role, name: role, email: `${role}@x.sa`, role });
    expect(rolesFor({ ownerAccountType: "company", team: [] })).toEqual(["editor", "studio", "viewer"]);
    expect(rolesFor({ ownerAccountType: "company", team: [member("studio")] })).toEqual(["editor", "viewer"]);
    // The studio's own row keeps its role on offer.
    expect(rolesFor({ ownerAccountType: "company", team: [member("studio")] }, "studio")).toContain("studio");
    expect(rolesFor({ ownerAccountType: "studio", team: [] })).toEqual(["editor", "viewer", "client"]);
  });
});

describe("The voice per channel", () => {
  it("is a paid or trial Company brand's only", async () => {
    const { hasVoicePerChannel } = await import("./accountExperience");
    expect(hasVoicePerChannel({ ownerAccountType: "company", companyFree: false })).toBe(true);
    expect(hasVoicePerChannel({ ownerAccountType: "company", companyFree: true })).toBe(false);
    expect(hasVoicePerChannel({ ownerAccountType: "studio" })).toBe(false);
    expect(hasVoicePerChannel({ ownerAccountType: "freelancer" })).toBe(false);
  });
});
