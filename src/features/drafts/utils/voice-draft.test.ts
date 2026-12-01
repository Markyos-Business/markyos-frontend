import { describe, expect, it } from "vitest";
import type { Draft } from "@/types";
import { newTerms, voiceDraftOf } from "./voice-draft";

const draft = (content: string, targetType: Draft["targetType"] = "voiceProfile"): Draft => ({
  id: "d1",
  targetType,
  targetRef: "voice",
  content,
  source: "ai",
  provenance: { summary: "", inputs: [], requestedBy: "" },
  status: "pending",
  createdAt: 0,
  decidedAt: null,
  decidedBy: null,
});

describe("voice drafts", () => {
  it("reads a voice draft's content and defaults what's missing", () => {
    const voice = voiceDraftOf(draft(JSON.stringify({ traits: [{ trait: "Warm" }], digits: "arabic_indic" })));
    expect(voice?.traits).toHaveLength(1);
    expect(voice?.channels).toEqual([]);
    expect(voice?.digits).toBe("arabic_indic");
  });

  it("isn't a voice draft when the target differs or the JSON is broken", () => {
    expect(voiceDraftOf(draft("{}", "strategyField"))).toBeNull();
    expect(voiceDraftOf(draft("not json"))).toBeNull();
  });

  it("skips key terms the brand already has, in either language", () => {
    const have = [{ id: "k1", say: "Roastery", sayAr: "", avoid: "" }, { id: "k2", say: "", sayAr: "قهوة مختصة", avoid: "" }];
    const proposed = [
      { say: "roastery", sayAr: "محمصة", avoid: "factory" },
      { say: "specialty coffee", sayAr: "قهوة مختصة", avoid: "" },
      { say: "barista", sayAr: "باريستا", avoid: "" },
    ];
    expect(newTerms(have, proposed).map((t) => t.say)).toEqual(["barista"]);
  });
});
