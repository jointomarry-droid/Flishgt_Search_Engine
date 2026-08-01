import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { detectLocale, translate } from "@/lib/i18n";
import { DashboardClient } from "@/components/dashboard/dashboard-client";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Manage your searches, trips, favorites and price alerts.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/auth/signin?callbackUrl=/dashboard");
  }

  const cookieStore = await cookies();
  const headerStore = await headers();
  const locale = detectLocale(headerStore, cookieStore.get("locale")?.value);
  const t = (key: string, params?: Record<string, string | number>) => translate(locale, key, params);

  const userId = session.user.id;

  const [searchHistory, trips, favorites, alerts, user] = await Promise.all([
    prisma.searchHistory.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 20 }),
    prisma.trip.findMany({ where: { userId }, orderBy: { createdAt: "desc" } }),
    prisma.favorite.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 50 }),
    prisma.priceAlert.findMany({ where: { userId }, orderBy: { createdAt: "desc" } }),
    prisma.user.findUnique({ where: { id: userId }, select: { email: true, role: true, locale: true, currency: true, createdAt: true } }),
  ]);

  const labels = {
    title: t("dash.title"),
    welcome: t("dash.welcome", { name: session.user.name ?? session.user.email ?? "" }),
    subtitle: t("dash.subtitle"),
    statSearches: t("dash.stat.searches"),
    statTrips: t("dash.stat.trips"),
    statFavorites: t("dash.stat.favorites"),
    statAlerts: t("dash.stat.alerts"),
    searchHistory: t("dash.searchHistory"),
    trips: t("dash.trips"),
    favorites: t("dash.favorites"),
    alerts: t("dash.alerts"),
    noData: t("dash.noData"),
    createTrip: t("dash.createTrip"),
    delete: t("dash.delete"),
    emptyHistory: t("dash.empty.history"),
    emptyTrips: t("dash.empty.trips"),
    emptyFavorites: t("dash.empty.favorites"),
    emptyAlerts: t("dash.empty.alerts"),
    accountTitle: t("dash.account.title"),
    accountLocale: t("dash.account.locale"),
    accountCurrency: t("dash.account.currency"),
    accountRole: t("dash.account.role"),
    memberSince: t("dash.account.memberSince"),
    save: t("common.save"),
    saved: t("common.saved"),
    signOut: t("nav.sign-out"),
    active: t("alert.toggle"),
    from: t("search.from"),
    to: t("search.to"),
  };

  return (
    <DashboardClient
      user={user ? { id: userId, name: session.user.name ?? null, email: user.email, role: user.role, locale: user.locale, currency: user.currency, createdAt: user.createdAt } : null}
      labels={labels}
      searchHistory={searchHistory}
      trips={trips}
      favorites={favorites}
      alerts={alerts}
      locale={locale}
    />
  );
}
