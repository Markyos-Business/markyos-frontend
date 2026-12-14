import { describe, expect, it } from "vitest";
import { connectSteps } from "./connect-steps-copy";

describe("connect steps", () => {
  it("gives both apps, both ways in, in both languages, with the same number of steps", () => {
    const en = connectSteps(false);
    const ar = connectSteps(true);
    for (const app of ["chatgpt", "claude"] as const) {
      for (const mode of ["signin", "link"] as const) {
        expect(en.steps[app][mode].length).toBeGreaterThan(2);
        expect(ar.steps[app][mode].length).toBe(en.steps[app][mode].length);
        expect(ar.check[app][mode]).toBeTruthy();
      }
    }
  });

  it("tells each app which authentication to pick", () => {
    const en = connectSteps(false);
    expect(en.steps.chatgpt.signin.join(" ")).toContain("OAuth");
    expect(en.steps.chatgpt.link.join(" ")).toContain("No authentication");
    expect(en.steps.claude.link.join(" ")).toContain("No sign-in");
    expect(en.steps.chatgpt.signin.join(" ")).toContain("I understand and want to continue");
  });
});
