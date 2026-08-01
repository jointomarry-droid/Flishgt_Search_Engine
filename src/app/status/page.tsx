import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { detectLocale, translate } from "@/lib/i18n";
import { FlightStatusClient } from "@/components/status/flight-status-client";

export const metadata: Metadata = {
  title: "Live flight status",
  description:
    "Track live flight status, delays and gate information for any flight number.",
  alternates: { canonical: "/status" },
};

export const dynamic = "force-dynamic";

export default async function StatusPage() {
  const cookieStore = await cookies();
  const headerStore = await headers();
  const locale = detectLocale(headerStore, cookieStore.get("locale")?.value);
  const t = (key: string) => translate(locale, key);

  const labels = {
    title: t("status.title"),
    subtitle: t("status.subtitle"),
    number: t("status.number"),
    search: t("status.search"),
    onTime: t("status.on_time"),
    delayed: t("status.delayed"),
    boarding: t("status.boarding"),
    departed: t("status.departed"),
    arrived: t("status.arrived"),
    cancelled: t("status.cancelled"),
    diverted: t("status.diverted"),
    from: t("status.from"),
    to: t("status.to"),
    scheduled: t("status.scheduled"),
    estimated: t("status.estimated"),
    terminal: t("status.terminal"),
    gate: t("status.gate"),
    baggage: t("status.baggage"),
    progress: t("status.progress"),
    lastUpdated: t("status.lastUpdated"),
    error: t("common.error"),
    placeholder: "AA100",
  };

  return <FlightStatusClient labels={labels} />;
}
