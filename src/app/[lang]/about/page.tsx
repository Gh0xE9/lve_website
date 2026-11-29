import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "@/components/ExternalLink";
import { Markdown } from "@/components/Markdown";
import { alternates, getDict, langOf, lp } from "@/lib/i18n";
import { REPO, REPO_URL, SUBMIT_URL } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langOf(params);
  const t = getDict(lang).about;
  return { title: t.metaTitle, description: t.metaDesc, alternates: alternates(lang, "/about") };
}

export default async function AboutPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params);
  const d = getDict(lang);
  const t = d.about;
  return (
    <div>
      <p className="eyebrow">{t.eyebrow}</p>
      <h1 className="h-page mt-1 mb-6">{t.title}</h1>

      <div className="grid items-stretch gap-5 md:grid-cols-2">
        <section className="panel flex h-full min-w-0 flex-col" aria-labelledby="pos-h">
          <h2 id="pos-h" className="panel-title">{t.positioning}</h2>
          <div className="flex-1 px-5 py-5">
            <Markdown text={t.p1} />
            <Markdown className="mt-3" text={t.p2} />
            <div className="prose-lve mt-3">
              <p>{t.p3} <ExternalLink href={REPO_URL} className="font-mono">{REPO}</ExternalLink></p>
            </div>
          </div>
        </section>

        <section id="criteria" className="panel flex h-full min-w-0 flex-col scroll-mt-24" aria-labelledby="crit-h">
          <h2 id="crit-h" className="panel-title">{t.criteria}</h2>
          <div className="flex-1 px-5 py-5">
            <p className="font-semibold text-fg">{t.willInclude}</p>
            <ol className="mt-2 list-decimal space-y-1.5 pl-6 text-[15px] leading-7 text-fg/90">
              {t.include.map((x) => (
                <li key={x}><Markdown className="prose-lve-tight" text={x} /></li>
              ))}
            </ol>
            <p className="mt-4 font-semibold text-fg">{t.wontInclude}</p>
            <ol className="mt-2 list-decimal space-y-1.5 pl-6 text-[15px] leading-7 text-fg/90">
              {t.exclude.map((x) => (
                <li key={x}><Markdown className="prose-lve-tight" text={x} /></li>
              ))}
            </ol>
            <p className="mt-4 font-semibold text-fg">{t.dsHeading}</p>
            <p className="mt-2 text-[15px] leading-7 text-fg/90">
              {t.dsBody} <Link href={lp(lang, "/scoring")}>{d.nav.scoring}</Link>{t.dsBody2} <Link href={lp(lang, "/submit")}>{d.nav.submit}</Link>.
            </p>
            <p className="mt-4 font-semibold text-fg">{t.numbering}</p>
            <Markdown className="mt-2" text={t.numberingBody} />
            <div className="mt-5 flex flex-wrap gap-3">
              <ExternalLink href={SUBMIT_URL} className="btn-primary">{t.submit}</ExternalLink>
              <Link href={lp(lang, "/submit")} className="btn-ghost">{d.nav.submit}</Link>
            </div>
          </div>
        </section>
      </div>

      <section id="disclaimer" className="mt-8 scroll-mt-24" aria-labelledby="disc-h">
        <h2 id="disc-h" className="h-section">
          <span className="text-[var(--color-notice-fg)]">{t.disclaimer}</span>
          <small className="ml-2 text-sm font-medium text-muted">{t.disclaimerEn}</small>
        </h2>
        <ol className="mt-5 grid list-none items-stretch gap-4 p-0 md:grid-cols-2 xl:grid-cols-3">
          {d.disclaimer.map((x, i) => (
            <li key={x.title} className="panel flex h-full min-w-0 flex-col px-5 py-5">
              <p className="label-mono text-neon">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-2 text-base font-bold leading-snug text-fg">{x.title}</h3>
              <Markdown className="prose-lve-tight mt-2 text-sm" text={x.body} />
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
