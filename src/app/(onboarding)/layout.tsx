import { HelpPanelProvider } from "@/features/helpcenter";

/** The first-run screens have no app frame, so the Help panel is here for their Help button. */
export default function OnboardingLayout({ children }: LayoutProps<"/">) {
  return <HelpPanelProvider>{children}</HelpPanelProvider>;
}
