"use client";

import { AlertBanner, Button } from "@/components/ui";
import { useInterfaceLang } from "@/contexts/useInterfaceLang";
import { ONBOARDING_COPY as c, pick } from "../copy";

/** Above every page of the demo brand (spec section 8). */
export function DemoBanner() {
  const { lang } = useInterfaceLang();
  return (
    <div className="px-space-8 pt-space-5" data-demo-banner>
      <AlertBanner
        tone="info"
        message={pick(c.demoBanner, lang)}
        action={
          <Button size="sm" variant="secondary" href="/brands/new">
            {pick(c.demoStart, lang)}
          </Button>
        }
      />
    </div>
  );
}
