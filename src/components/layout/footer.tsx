import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { translate } from "@/lib/i18n";
import { SITE_NAME } from "@/lib/constants";

export function Footer({ locale }: { locale: string }) {
  const t = (key: string, params?: Record<string, string | number>) =>
    translate(locale as "en", key, params);

  const company = [
    { href: "/deals", label: t("footer.links.status") },
    { href: "/status", label: t("footer.links.status") },
    { href: "/auth/register", label: t("nav.register") },
  ];
  const legal = [
    { href: "#", label: t("footer.links.privacy") },
    { href: "#", label: t("footer.links.terms") },
    { href: "#", label: t("footer.links.cookies") },
  ];
  const support = [
    { href: "#", label: t("footer.links.help") },
    { href: "#", label: t("footer.links.contact") },
    { href: "#", label: t("footer.links.about") },
  ];

  return (
    <footer className="border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-3">
            <Logo />
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {t("footer.tagline")}
            </p>
            <p className="text-xs leading-relaxed text-slate-400 dark:text-slate-500">
              {t("footer.priceDisclaimer")}
            </p>
          </div>
          <FooterCol title={t("footer.company")} links={company} />
          <FooterCol title={t("footer.legal")} links={legal} />
          <FooterCol title={t("footer.support")} links={support} />
        </div>
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-400 dark:border-slate-800 dark:text-slate-500 sm:flex-row">
          <p>{t("footer.rights", { year: new Date().getFullYear() })}</p>
          <p>
            {SITE_NAME} · Compare · Book · Fly
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div>
      <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">{title}</h3>
      <ul className="space-y-2">
        {links.map((l) => (
          <li key={l.label + l.href}>
            <Link
              href={l.href}
              className="text-sm text-slate-500 transition-colors hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
