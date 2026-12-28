"use client";

import { useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/contexts/AppContext";
import { useFreeBrandGate } from "@/features/billing";
import { createForm } from "@/features/discovery";
import type { Workspace } from "@/types";
import { trackOnboarding } from "../api/onboarding.api";
import type { ActiveOnboarding, OnboardingPatch } from "../types";
import { handoverItems } from "../utils/handover";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Details = { name: string; template: string; lang: "en" | "ar"; source: "paste" | "questions"; way: "file" | "interview" };

/**
 * What the wizard's buttons do. A new brand saves in the background, so the
 * first questionnaire is retried for a few seconds until the server has it.
 */
export function useFirstMove(onboarding: ActiveOnboarding, save: (patch: OnboardingPatch) => Promise<unknown>) {
  const { createWorkspace, openDemo, state } = useApp();
  const gate = useFreeBrandGate();
  const router = useRouter();
  const { orgName, side, firstMove } = onboarding;

  /** The person's own brands, for someone who changes their goal later. */
  const brands = useMemo(() => state.workspaces.filter((w) => !w.isDemo && w.ownerAccountId === state.session?.accountId), [state.workspaces, state.session]);

  /** The brand they picked, or a new one by that name if their plan has room (the upgrade window opens if not). */
  const withBrand = useCallback(
    (choice: { id: string } | { name: string }, then: (brand: Workspace) => void) => {
      if ("id" in choice) {
        const mine = brands.find((b) => b.id === choice.id);
        if (mine) then(mine);
        return;
      }
      gate(() => then(createWorkspace(choice.name)));
    },
    [brands, gate, createWorkspace]
  );

  const makeForm = useCallback(async (brand: Workspace, { name, template, lang }: Details) => {
    for (let attempt = 0; ; attempt++) {
      try {
        return await createForm({ brandId: brand.id, name, templateKey: template, languages: ["ar", "en"], primaryLanguage: lang });
      } catch (err) {
        if (attempt === 7) throw err;
        await wait(600);
      }
    }
  }, []);

  /** Opens the goal's own task on that brand. */
  const open = useCallback(
    async (goal: string, brand: Workspace, details: Details) => {
      const base = `/w/${brand.slug}`;
      let href = `${base}/first-identity`;
      void trackOnboarding("first_move_chosen", { choice: "real", goal });
      if (goal === "discovery") {
        const form = await makeForm(brand, details);
        void trackOnboarding("brief_created", { template: details.template }, brand.id);
        href = `${base}/forms/${form.id}/edit`;
      } else if (goal === "projects" || goal === "files") {
        href = `${base}/first-files`;
      } else if (goal === "strategy") {
        void trackOnboarding("strategy_source_chosen", { source: details.way }, brand.id);
        href = `${base}/strategy-setup?source=${details.way}`;
      } else if (goal === "voice" || goal === "check") {
        void trackOnboarding("voice_source_chosen", { source: details.source }, brand.id);
        href = `${base}/voice-setup?source=${details.source}`;
      } else if (goal === "handoff" && handoverItems(brand).some((i) => i.ready)) {
        href = `${base}/handover`;
      }
      await save({ step: "done", firstMove: "real" });
      router.push(href);
    },
    [makeForm, save, router]
  );

  /** Into the workspace: never punished (spec 4.4); the first steps offer the same task. */
  const skip = useCallback(
    async (answers: OnboardingPatch = {}) => {
      void trackOnboarding("first_move_chosen", { choice: "skip" });
      const name = (answers.orgName ?? orgName).trim();
      // A company works on one brand, its own, so its workspace is that brand.
      const home = brands[0] ?? (side === "company" && name ? createWorkspace(name) : null);
      // No goal picked: a company's first steps start from its strategy, with Nabeeh.
      const goal = answers.goal || onboarding.goal || (side === "company" ? "strategy" : "");
      await save({ ...answers, ...(goal && { goal }), step: "done", firstMove: firstMove || "skip" });
      router.push(home && side === "company" ? `/w/${home.slug}/overview` : "/brands");
    },
    [brands, createWorkspace, firstMove, onboarding.goal, orgName, save, side, router]
  );

  /** The demo brand: look around a finished one first, and start a real one from there. */
  const tryDemo = useCallback(async () => {
    const demo = await openDemo();
    if (!demo) throw new Error("demo_unavailable");
    void trackOnboarding("first_move_chosen", { choice: "demo" });
    await save({ step: "done", firstMove: "demo" });
    router.push(`/w/${demo.slug}/overview`);
  }, [openDemo, save, router]);

  const back = useCallback(async () => {
    void trackOnboarding("wizard_back", { from_screen: "first" });
    await save({ step: "about" });
  }, [save]);

  return { brands, withBrand, open, skip, tryDemo, back };
}
