"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { useSession } from "@/contexts/AppContext";
import { getOnboarding, saveOnboarding } from "../api/onboarding.api";
import type { Onboarding, OnboardingPatch } from "../types";

/*
 * One copy of the onboarding state for the whole tab: the layout's redirect,
 * the wizard and the checklist card all read it, and a save anywhere updates
 * all three. Loaded once per signed-in account; `refresh` asks again (the
 * checklist ticks from server facts, so it re-reads after the person acts).
 */
let current: Onboarding | null = null;
let loadedFor: string | null = null;
let inflight: Promise<void> | null = null;
const listeners = new Set<() => void>();

function emit(next: Onboarding | null) {
  current = next;
  listeners.forEach((l) => l());
}

function load(accountId: string, force = false) {
  if (!force && loadedFor === accountId && (current || inflight)) return inflight ?? Promise.resolve();
  loadedFor = accountId;
  inflight = getOnboarding()
    .then((o) => {
      if (loadedFor === accountId) emit(o);
    })
    // A failed read means no wizard and no checklist, never a blocked app.
    .catch(() => {
      if (loadedFor === accountId) emit({ active: false });
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** The signed-in person's onboarding, or null while it loads. */
export function useOnboarding() {
  const session = useSession();
  const accountId = session?.accountId ?? null;
  const state = useSyncExternalStore(subscribe, () => (loadedFor === accountId ? current : null), () => null);

  useEffect(() => {
    if (accountId) void load(accountId);
  }, [accountId]);

  const save = useCallback(async (patch: OnboardingPatch) => {
    const next = await saveOnboarding(patch);
    emit(next);
    return next;
  }, []);

  const refresh = useCallback(() => {
    if (accountId) void load(accountId, true);
  }, [accountId]);

  return { onboarding: state, save, refresh };
}
