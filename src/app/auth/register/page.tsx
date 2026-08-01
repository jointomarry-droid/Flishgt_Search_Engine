import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { detectLocale, translate } from "@/lib/i18n";
import { RegisterClient } from "@/components/auth/register-client";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create a free SkyMeta account to save trips, track prices and get flight deals.",
};

export default async function RegisterPage() {
  const cookieStore = await cookies();
  const headerStore = await headers();
  const locale = detectLocale(headerStore, cookieStore.get("locale")?.value);
  const t = (key: string) => translate(locale, key);

  const labels = {
    title: t("auth.register.title"),
    subtitle: t("auth.register.subtitle"),
    name: t("auth.name"),
    email: t("auth.email"),
    password: t("auth.password"),
    button: t("auth.register.button"),
    haveAccount: t("auth.haveAccount"),
    signinLink: t("auth.signin.link"),
    errorExists: t("auth.error.exists"),
    errorGeneric: t("auth.error.generic"),
  };

  return <RegisterClient labels={labels} />;
}
