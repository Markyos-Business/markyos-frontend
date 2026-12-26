"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/contexts/AppContext";
import { useFreeBrandGate } from "@/features/billing";
import { createForm } from "@/features/discovery";
import { trackOnboarding } from "../api/onboarding.api";
import type { OnboardingPatch } from "../types";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Screen 3's actions. A new brand saves in the background, so the first
 * questionnaire is retried for a few seconds until the server has the brand.
 */
export function useFirstMove(save: (patch: OnboardingPatch) => Promise<unknown>) {
  const { createWorkspace, openDemo, state } = useApp();
  const gate = useFreeBrandGate();
  const router = useRouter();

  /** A brand of mine to land on, made from `name` when I have none yet. */
  const brandFor = useCallback(
    (name: string) =>
      new Promise<{ id: string; slug: string }>((resolve) => {
        const mine = state.workspaces.find((w) => !w.isDemo && w.ownerAccountId === state.session?.accountId);
        if (mine) return resolve(mine);
        gate(() => resolve(createWorkspace(name)));
      }),
    [state.workspaces, state.session, gate, createWorkspace]
  );

  /** Studio: make the client's brand and its first questionnaire, then open it. */
  const prepareForm = useCallback(
    async (client: string, templateKey: string, lang: "en" | "ar") => {
      const brand = await brandFor(client);
      let form: { id: string } | null = null;
      for (let attempt = 0; attempt < 8 && !form; attempt++) {
        try {
          form = await createForm({ brandId: brand.id, name: client, templateKey, languages: ["ar", "en"], primaryLanguage: lang });
        } catch (err) {
          if (attempt === 7) throw err;
          await wait(600);
        }
      }
      trackOnboarding("first_move_chosen", { choice: "real" });
      trackOnboarding("brief_created", { template: templateKey }, brand.id);
      await save({ step: "done", firstMove: "real" });
      router.push(`/w/${brand.slug}/forms/${form!.id}/edit`);
    },
    [brandFor, save, router]
  );

  /** Company: the company's brand, then its voice (Personality & tone). */
  const startVoice = useCallback(
    async (orgName: string, source: "paste" | "questions") => {
      const brand = await brandFor(orgName);
      trackOnboarding("first_move_chosen", { choice: "real" });
      trackOnboarding("voice_source_chosen", { source }, brand.id);
      await save({ step: "done", firstMove: "real" });
      router.push(`/w/${brand.slug}/voice-setup?source=${source}`);
    },
    [brandFor, save, router]
  );

  /** Skip: never punished (spec 4.4); the checklist's first item is the same move. */
  const skip = useCallback(
    async (side: "studio" | "company", orgName: string) => {
      trackOnboarding("first_move_chosen", { choice: "skip" });
      if (side === "company") {
        const brand = await brandFor(orgName);
        await save({ step: "done", firstMove: "skip" });
        router.push(`/w/${brand.slug}/overview`);
        return;
      }
      await save({ step: "done", firstMove: "skip" });
      router.push("/brands");
    },
    [brandFor, save, router]
  );

  /** The demo brand (spec section 8): explore first, start a real one later. */
  const tryDemo = useCallback(async () => {
    const demo = await openDemo();
    if (!demo) throw new Error("demo_unavailable");
    trackOnboarding("first_move_chosen", { choice: "demo" });
    await save({ step: "done", firstMove: "demo" });
    router.push(`/w/${demo.slug}/overview`);
  }, [openDemo, save, router]);

  const back = useCallback(async () => {
    trackOnboarding("wizard_back", { from_screen: "first" });
    await save({ step: "about" });
  }, [save]);

  return { prepareForm, startVoice, skip, tryDemo, back };
}
