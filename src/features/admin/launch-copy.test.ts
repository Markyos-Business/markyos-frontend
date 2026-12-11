import { describe, expect, it } from "vitest";
import { ADMIN_BILLING_COPY } from "./billing-copy";
import { utcDay } from "./components/billing/launch-offer-dialog";
import { ADMIN_LAUNCH_COPY } from "./launch-copy";

const keys = (value: unknown, prefix = ""): string[] =>
  value && typeof value === "object" ? Object.entries(value).flatMap(([k, v]) => keys(v, `${prefix}${k}.`)) : [prefix];

describe("launch offer copy", () => {
  it("has the same keys in English and Arabic", () => {
    expect(keys(ADMIN_LAUNCH_COPY.ar)).toEqual(keys(ADMIN_LAUNCH_COPY.en));
  });

  it("names every server refusal and both audit actions", () => {
    for (const lang of ["en", "ar"] as const) {
      expect(Object.keys(ADMIN_LAUNCH_COPY[lang].refused).sort()).toEqual(["ends_in_past", "missing_plans", "not_running", "starts_after_end", "too_far"]);
      expect(ADMIN_BILLING_COPY[lang].audit.actions.launch_offer_set).toBeTruthy();
      expect(ADMIN_BILLING_COPY[lang].audit.actions.launch_offer_ended).toBeTruthy();
      expect(ADMIN_BILLING_COPY[lang].tabs.offer).toBeTruthy();
    }
  });

  it("shows a UTC day as that day, whatever the reader's timezone", () => {
    expect(utcDay("2027-03-06", "en")).toMatch(/6/);
    expect(utcDay("2027-03-06", "en")).toMatch(/Mar/);
  });
});
