"use client";

import { AppFooter } from "@/components/ui";
import { BrandsHeader, BrandsSearch, BrandsView, BrandsWelcome, useBrandsPage } from "@/features/brands";

export default function BrandsPage() {
  const page = useBrandsPage();
  if (!page) return null;
  return (
    <div className="min-h-screen flex flex-col bg-surface-0">
      <BrandsHeader {...page.header} />
      <main className="flex flex-1 flex-col">
        <BrandsView
          {...page.view}
          search={<BrandsSearch {...page.header} />}
          welcome={<BrandsWelcome c={page.view.c} lang={page.view.lang} reviewer={page.view.reviewer} brands={page.view.brands} />}
        />
      </main>
      <AppFooter lang={page.view.lang} className="mx-auto w-full max-w-[1240px] px-space-6 pb-space-8 sm:px-space-10" />
    </div>
  );
}
