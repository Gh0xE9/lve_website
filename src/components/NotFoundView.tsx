import Link from "next/link";
import { getDict, lp, type Locale } from "@/lib/i18n";

export function NotFoundView({ lang }: { lang: Locale }) {
  const d = getDict(lang);
  return (
    <section className="mx-auto max-w-xl py-16 text-center">
      <p className="ds-fg text-6xl font-extrabold tracking-tight" data-tier="severe">404</p>
      <h1 className="mt-4 text-2xl font-bold text-fg">{d.notFound.title}</h1>
      <p className="mt-2 text-sm leading-6 text-muted">{d.notFound.body}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href={lp(lang)} className="btn-primary">{d.notFound.home}</Link>
        <Link href={lp(lang, "/vulns")} className="btn-ghost">{d.notFound.browse}</Link>
      </div>
    </section>
  );
}
