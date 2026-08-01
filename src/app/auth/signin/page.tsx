import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { detectLocale, translate } from "@/lib/i18n";
import { SignInClient } from "@/components/auth/sign-in-client";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your SkyMeta account to save trips, track prices and more.",
};

export default async function SignInPage() {
  const cookieStore = await cookies();
  const headerStore = await headers();
  const locale = detectLocale(headerStore, cookieStore.get("locale")?.value);
  const t = (key: string) => translate(locale, key);

  const labels = {
    title: t("auth.signin.title"),
    subtitle: t("auth.signin.subtitle"),
    email: t("auth.email"),
    password: t("auth.password"),
    button: t("auth.signin.button"),
    noAccount: t("auth.noAccount"),
    registerLink: t("auth.register.link"),
    errorInvalid: t("auth.error.invalid"),
    errorGeneric: t("auth.error.generic"),
    demo: t("auth.demo"),
  };

  return <SignInClient labels={labels} />;
}
