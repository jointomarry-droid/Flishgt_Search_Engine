import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { cookies, headers } from "next/headers";
import { getServerSession } from "next-auth";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { SiteHeader } from "@/components/layout/site-header";
import { Footer } from "@/components/layout/footer";
import { AnalyticsTracker } from "@/components/analytics/analytics-tracker";
import { authOptions } from "@/lib/auth";
import { detectLocale } from "@/lib/i18n";
import { SITE_NAME, SITE_DESCRIPTION } from "@/lib/constants";
import { translate } from "@/lib/i18n";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://skymeta.example";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${SITE_NAME} — Cheap flights | Compare 100+ airlines & OTAs`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "cheap flights",
    "flight comparison",
    "flight search",
    "metasearch",
    "airline tickets",
    "flight deals",
    "book flights online",
  ],
  authors: [{ name: SITE_NAME }],
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${SITE_NAME} — Compare cheap flights from 100+ airlines`,
    description: SITE_DESCRIPTION,
    url: siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — Compare cheap flights`,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  category: "travel",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1120" },
  ],
  width: "device-width",
  initialScale: 1,
  colorScheme: "light dark",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const cookieStore = await cookies();
  const headerStore = await headers();
  const locale = detectLocale(headerStore, cookieStore.get("locale")?.value);
  const currency = cookieStore.get("currency")?.value ?? "USD";

  const session = await getServerSession(authOptions).catch(() => null);
  const isAuthenticated = Boolean(session?.user);
  const isAdmin = session?.user?.role === "ADMIN";

  const nav = {
    flights: translate(locale, "nav.flights"),
    deals: translate(locale, "nav.deals"),
    status: translate(locale, "nav.flight-status"),
    dashboard: translate(locale, "nav.dashboard"),
    admin: translate(locale, "nav.admin"),
    signIn: translate(locale, "nav.sign-in"),
    register: translate(locale, "nav.register"),
    signOut: translate(locale, "nav.sign-out"),
  };

  return (
    <html lang={locale} className={`${geistSans.variable} ${geistMono.variable} antialiased`} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col bg-background text-foreground">
        <ThemeProvider>
          <AnalyticsTracker />
          <SiteHeader
            locale={locale}
            currency={currency}
            nav={nav}
            isAuthenticated={isAuthenticated}
            isAdmin={isAdmin}
          />
          <main className="flex-1">{children}</main>
          <Footer locale={locale} />
        </ThemeProvider>
      </body>
    </html>
  );
}
