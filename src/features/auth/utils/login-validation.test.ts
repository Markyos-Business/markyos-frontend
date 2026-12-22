import { describe, expect, it } from "vitest";
import { validateLogin } from "./login-validation";

describe("validateLogin", () => {
  it("asks for both fields", () => {
    expect(validateLogin("  ", "")).toEqual({ email: "required", password: true });
  });
  it("refuses an address that isn't one", () => {
    expect(validateLogin("nour@", "x")).toEqual({ email: "invalid" });
  });
  it("takes a padded address and never trims the password", () => {
    expect(validateLogin("  nour@studio.sa ", " ")).toEqual({});
  });
});
