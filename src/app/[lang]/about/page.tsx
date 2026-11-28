import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "@/components/ExternalLink";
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
    <div className="prose-lve">
      <p className="eyebrow">{t.eyebrow}</p>
      <h1 className="h-page mt-1 mb-6">{t.title}</h1>

      <section className="panel mb-8" aria-labelledby="pos-h">
        <h2 id="pos-h" className="panel-title">{t.positioning}</h2>
        <div className="measure px-5 py-5">
          <p>{t.p1}</p>
          <p>{t.p2}</p>
          <p>
            {t.p3} <ExternalLink href={REPO_URL} className="font-mono">{REPO}</ExternalLink>
          </p>
        </div>
      </section>

      <section id="criteria" className="panel mb-8 scroll-mt-24" aria-labelledby="crit-h">
        <h2 id="crit-h" className="panel-title">{t.criteria}</h2>
        <div className="measure px-5 py-5">
          <p className="font-semibold text-fg">{t.willInclude}</p>
          <ol>{t.include.map((x) => (<li key={x}>{x}</li>))}</ol>
          <p className="mt-4 font-semibold text-fg">{t.wontInclude}</p>
          <ol>{t.exclude.map((x) => (<li key={x}>{x}</li>))}</ol>
          <p className="mt-4 font-semibold text-fg">{t.dsHeading}</p>
          <p>
            {t.dsBody} <Link href={lp(lang, "/scoring")}>{d.nav.scoring}</Link>{t.dsBody2} <Link href={lp(lang, "/submit")}>{d.nav.submit}</Link>.
          </p>
          <p className="mt-4 font-semibold text-fg">{t.numbering}</p>
          <p>{t.numberingBody}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <ExternalLink href={SUBMIT_URL} className="btn-primary">{t.submit} ↗</ExternalLink>
            <Link href={lp(lang, "/submit")} className="btn-ghost">{d.nav.submit}</Link>
          </div>
        </div>
      </section>

      <section id="disclaimer" className="panel scroll-mt-24" aria-labelledby="disc-h">
        <h2 id="disc-h" className="panel-title"><span className="text-[var(--color-notice-fg)]">{t.disclaimer}</span><small>{t.disclaimerEn}</small></h2>
        <ol className="measure px-5 py-5 pl-11">
          {d.disclaimer.map((x) => (
            <li key={x.title} className="mb-3">
              <strong>{x.title}</strong>
              <p className="mt-1 mb-0! text-sm leading-6 text-fg/80">{x.body}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
