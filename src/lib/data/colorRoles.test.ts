import { describe, expect, it } from "vitest";
import { COLOR_ROLES, colorRoleName, colorUsage } from "./colorRoles";

describe("colour roles", () => {
  it("names a role in each language, and nothing for none", () => {
    expect(colorRoleName("background", false)).toBe("Background");
    expect(colorRoleName("background", true)).toBe("خلفية");
    expect(colorRoleName("", false)).toBe("");
    expect(colorRoleName(undefined, true)).toBe("");
    expect(COLOR_ROLES.map((r) => r.value)).toEqual(["", "primary", "background", "text", "accent"]);
  });

  it("gives the usage in the reader's language, or the other when that's all there is", () => {
    expect(colorUsage({ usage: "Social", usageAr: "تواصل" }, true)).toBe("تواصل");
    expect(colorUsage({ usage: "Social", usageAr: "تواصل" }, false)).toBe("Social");
    expect(colorUsage({ usage: "Social" }, true)).toBe("Social");
    expect(colorUsage({}, false)).toBe("");
  });
});
