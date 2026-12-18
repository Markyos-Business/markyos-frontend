import { PrintAnswersView } from "@/features/discovery";

/** A questionnaire's answers laid out for paper; the browser's print dialog saves the PDF. */
export default async function PrintAnswersPage({ params, searchParams }: PageProps<"/print/answers/[formId]">) {
  const { formId } = await params;
  const { response } = await searchParams;
  return <PrintAnswersView formId={formId} responseId={typeof response === "string" ? response : null} />;
}
