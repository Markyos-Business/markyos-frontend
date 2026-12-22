import { describe, expect, it } from "vitest";
import { rememberResetEmail, takeResetEmail } from "./reset-email";

describe("the email handed from login to reset", () => {
  it("is read once, trimmed", () => {
    rememberResetEmail("  nour@studio.sa ");
    expect(takeResetEmail()).toBe("nour@studio.sa");
    expect(takeResetEmail()).toBe("");
  });
});
