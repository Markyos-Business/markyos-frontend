"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertBanner, Button, TypingDots } from "@/components/ui";
import { useApp } from "@/contexts/AppContext";
import { useInterfaceLang } from "@/contexts/useInterfaceLang";
import { ONBOARDING_COPY as c, pick } from "../copy";

/**
 * Opens the person's demo brand «سنبلة» / Sunbula (spec section 8) and goes
 * to its overview: the checklist's "Explore the demo project" lands here.
 */
export function DemoOpener() {
  const { openDemo, hydrated, state } = useApp();
  const signedIn = hydrated && !!state.session;
  const { lang } = useInterfaceLang();
  const router = useRouter();
  const [failed, setFailed] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    // After a full load the session arrives a moment later.
    if (!signedIn || started.current) return;
    started.current = true;
    const mine = state.workspaces.find((w) => w.isDemo && w.ownerAccountId === state.session?.accountId);
    if (mine) {
      router.replace(`/w/${mine.slug}/overview`);
      return;
    }
    void openDemo().then((demo) => {
      if (demo) router.replace(`/w/${demo.slug}/overview`);
      else setFailed(true);
    });
  }, [signedIn, state.workspaces, state.session, openDemo, router]);

  return (
    <div className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center gap-space-6 p-space-8 text-center">
      {failed ? (
        <>
          <AlertBanner message={pick(c.demoFailed, lang)} />
          <Button variant="secondary" href="/brands">
            {pick(c.demoBrands, lang)}
          </Button>
        </>
      ) : (
        <TypingDots label={pick(c.demoOpening, lang)} />
      )}
    </div>
  );
}
