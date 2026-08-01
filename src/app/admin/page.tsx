import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { AdminClient } from "@/components/admin/admin-client";
import { cookies, headers } from "next/headers";
import { detectLocale, translate } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Admin panel",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/auth/signin?callbackUrl=/admin");
  if (session.user.role !== "ADMIN") redirect("/");

  const cookieStore = await cookies();
  const headerStore = await headers();
  const locale = detectLocale(headerStore, cookieStore.get("locale")?.value);
  const t = (key: string) => translate(locale, key);

  const labels = {
    title: t("admin.title"),
    subtitle: t("admin.subtitle"),
    statUsers: t("admin.stat.users"),
    statSearches: t("admin.stat.searches"),
    statEvents: t("admin.stat.events"),
    statAvg: t("admin.stat.avg"),
    traffic: t("admin.traffic"),
    eventsTitle: t("admin.events.title"),
    partnersTitle: t("admin.partners.title"),
    addPartner: t("admin.partners.add"),
    name: t("admin.partners.name"),
    type: t("admin.partners.type"),
    commission: t("admin.partners.commission"),
    active: t("admin.partners.active"),
    noPartners: t("admin.partners.noPartners"),
    topRoutes: t("admin.topRoutes"),
    searchesTitle: t("admin.searches.title"),
    save: t("common.save"),
  };

  return <AdminClient labels={labels} />;
}
