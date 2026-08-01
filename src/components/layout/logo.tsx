import Link from "next/link";

export function Logo({
  href = "/",
  light = false,
}: {
  href?: string;
  light?: boolean;
}) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2">
      <span className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 shadow-sm transition-transform group-hover:scale-105">
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
        </svg>
      </span>
      <span
        className={`text-xl font-bold tracking-tight ${
          light ? "text-white" : "text-slate-900 dark:text-white"
        }`}
      >
        Sky<span className="text-brand-500">Meta</span>
      </span>
    </Link>
  );
}
