"use client";

import Link from "next/link";
import { ReactNode } from "react";
import { AuthLayout, LangToggle, MarkyosLogo } from "@/components/ui";
import { useDocumentLang } from "@/contexts/useInterfaceLang";
import { marketingHref } from "@/lib/marketing";
import { useAuthLang } from "../../hooks/shared/use-auth-lang";

/** The website pages someone may want before they have an account. */
const SITE_LINKS = [
  { path: "/help", key: "help" },
  { path: "/privacy", key: "privacy" },
  { path: "/terms", key: "terms" },
] as const;

/**
 * The frame around every signed-out screen: the kit's AuthLayout with the
 * auth pages' logo link and language switch.
 *
 * Login, registration and password reset were three separately-built pages
 * that happened to look similar, which is how the logo ended up a different
 * size on one of them and the footer link a different colour on another. One
 * component means the three genuinely match, and a fourth screen inherits the
 * layout instead of re-deriving it.
 *
 * `<main>` and a real `<h1>` because these are the only pages someone can
 * reach with no session: if the heading structure is wrong anywhere, it is
 * worst here, at the door.
 */
export function AuthShell({
  title,
  subtitle,
  children,
  footer,
  footerInside,
  step,
  wide,
  icon,
  above,
}: {
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  /** Draws the footer at the card's foot: a way back rather than another page. */
  footerInside?: boolean;
  /** Beside the language switch, e.g. "Step 1 of 2". */
  step?: ReactNode;
  /** No card, for wide content such as the account-type cards. */
  wide?: boolean;
  /** A round icon over a centred heading, for "we sent it" screens. */
  icon?: { name: string; tone: "info" | "success" };
  /** In the card, above the heading. */
  above?: ReactNode;
}) {
  const { lang, setLang, c, settled } = useAuthLang();
  useDocumentLang(lang, settled);
  return (
    <AuthLayout
      title={title}
      subtitle={subtitle}
      footer={footer}
      footerInside={footerInside}
      step={step}
      wide={wide}
      icon={icon}
      above={above}
      // Arabic first; the switch is here because these are the screens
      // someone sees before they have an account to keep a choice on.
      corner={<LangToggle value={lang} onChange={setLang} label={c.langSwitch} scope="chrome" tone="solid" />}
      bottom={SITE_LINKS.map(({ path, key }) => (
        <a key={path} href={marketingHref(path, lang)}>
          {c.site[key]}
        </a>
      ))}
      brand={
        <Link href="/" aria-label={c.home}>
          <MarkyosLogo variant="lockup" className="h-7 w-auto" isAr={lang === "ar"} />
        </Link>
      }
    >
      {children}
    </AuthLayout>
  );
}
