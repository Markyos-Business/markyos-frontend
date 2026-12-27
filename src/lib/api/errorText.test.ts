import { describe, expect, it } from "vitest";
import { ApiError } from "./client";
import { errorText, fieldErrors } from "./errorText";

describe("errorText", () => {
  it("names the kind of failure in the reader's language", () => {
    expect(errorText(new ApiError("Can't reach", 0), "ar")).toContain("تعذّر الاتصال");
    expect(errorText(new ApiError("Forbidden", 403), "en")).toBe("You don't have access to do this.");
    expect(errorText(new ApiError("Not found.", 404), "ar")).toContain("لم يعد");
    expect(errorText(new ApiError("boom", 502), "en")).toContain("on our side");
    expect(errorText(new ApiError("stale", 409), "en")).toContain("Reload");
  });
  it("says what the demo brand can't do, in both languages", () => {
    const refused = (status: number, code: string) => Object.assign(new ApiError("server words", status), { data: { code } });
    expect(errorText(refused(402, "demo_limit"), "ar", { en: "Couldn't check.", ar: "تعذّر الفحص." })).toContain("محاولات الذكاء الاصطناعي في التجربة");
    expect(errorText(refused(402, "demo_limit"), "en")).toContain("the demo's AI tries");
    expect(errorText(refused(403, "demo_brand"), "en")).toBe("That's off in the demo. Start your own project to use it.");
  });
  it("localizes rate limits with the right plural", () => {
    expect(errorText(new ApiError("x", 429, {}, null, null, 1), "en")).toBe("Too many attempts. Try again in 1\u00A0second.");
    expect(errorText(new ApiError("x", 429, {}, null, null, 2), "ar")).toBe("محاولات كثيرة. حاول مرة أخرى بعد ثانيتين.");
    expect(errorText(new ApiError("x", 429, {}, null, null, 300), "en")).toBe("Too many attempts. Try again in 5\u00A0minutes.");
    expect(errorText(new ApiError("x", 429), "en")).toBe("Too many attempts. Try again shortly.");
  });
  it("shows a validation message only in the language it was written in", () => {
    const err = new ApiError("A brand with this name already exists.", 400, { name: "A brand with this name already exists." });
    expect(errorText(err, "en")).toBe("A brand with this name already exists.");
    expect(errorText(err, "ar")).toBe("تعذّر الحفظ. راجع ما أدخلته وحاول مرة أخرى.");
    expect(errorText(err, "ar", { en: "Couldn't save.", ar: "تعذّر حفظ العلامة." })).toBe("تعذّر حفظ العلامة.");
    expect(fieldErrors(err, "en")).toEqual({ name: "A brand with this name already exists." });
    expect(fieldErrors(err, "ar")).toEqual({});
  });
  it("never shows a raw JavaScript error in the wrong language", () => {
    expect(errorText(new TypeError("Failed to fetch"), "ar")).toBe("حدث خطأ. حاول مرة أخرى.");
    expect(errorText(new Error("تعذّر قراءة الملف."), "ar")).toBe("تعذّر قراءة الملف.");
    expect(errorText("nope", "en")).toBe("Something went wrong. Try again.");
  });
});

describe("an AI tool at its monthly limit (pricing v5.1)", () => {
  const limited = (allowance: object | null) =>
    new ApiError("You've used this month's 40 uses.", 402, {}, { code: "limit_reached", quote: { allowance } });

  it("says how many uses the month had and when they renew, in both languages", () => {
    const err = limited({ onPlan: true, limit: 40, renewsOn: "2026-12-01" });
    expect(errorText(err, "en")).toBe("You've used this month's 40 uses. They renew on 1 Dec 2026.");
    const ar = errorText(err, "ar");
    expect(ar).toContain("40 استخدامًا");
    expect(ar).toContain("يتجدد في 1");
    expect(ar).toContain("2026");
  });

  it("says when the tool isn't on the plan", () => {
    expect(errorText(limited({ onPlan: false, limit: 0, renewsOn: "2026-12-01" }), "en")).toBe(
      "This AI tool isn't on this brand's plan."
    );
    expect(errorText(limited(null), "ar")).toBe("هذه الأداة ليست ضمن خطة هذه العلامة.");
    // A plan whose limit is 0 hasn't "used" anything: the tool isn't on it.
    expect(errorText(limited({ onPlan: true, limit: 0, renewsOn: "2026-12-01" }), "en")).toBe(
      "This AI tool isn't on this brand's plan."
    );
  });

  it("leaves other 402s to the usual rules", () => {
    const other = new ApiError("Subscribe to publish.", 402, {}, { code: "plan_required" });
    expect(errorText(other, "en")).toBe("Subscribe to publish.");
    expect(errorText(other, "ar", { en: "Nope.", ar: "لا." })).toBe("لا.");
  });
});
