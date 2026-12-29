import { describe, expect, it } from "vitest";
import { mockupsCopy } from "./copy";

const keys = (o: object): string[] =>
  Object.entries(o).flatMap(([k, v]) => (v && typeof v === "object" ? keys(v).map((c) => `${k}.${c}`) : [k]));

describe("mockupsCopy", () => {
  it("has the same words in English and Arabic", () => {
    expect(keys(mockupsCopy(true))).toEqual(keys(mockupsCopy(false)));
  });
  it("names the gallery «معرض النماذج التطبيقية» in Arabic", () => {
    expect(mockupsCopy(true).title).toBe("معرض النماذج التطبيقية");
  });
});
