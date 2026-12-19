import { PrintStrategyView } from "@/features/strategy";

/** A brand's strategy laid out for paper; the browser's print dialog saves the PDF. */
export default async function PrintStrategyPage({ params, searchParams }: PageProps<"/print/strategy/[slug]">) {
  const { slug } = await params;
  const { lang } = await searchParams;
  return <PrintStrategyView slug={slug} lang={typeof lang === "string" ? lang : undefined} />;
}
