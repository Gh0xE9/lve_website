import type { Metadata } from "next";
import Link from "next/link";
import { DsBadge } from "@/components/DsBadge";
import { ExternalLink } from "@/components/ExternalLink";
import { HowItWorks } from "@/components/HowItWorks";
import { Suspense } from "react";
import { PagedRecordTable } from "@/components/PagedRecordTable";
import { Avatar } from "@/components/Submitter";
import { SubmitCta } from "@/components/SubmitCta";
import { alternates, fmt, getDict, langOf, lp } from "@/lib/i18n";
import { localizeVuln, typeLabel } from "@/lib/localize";
import { SUBMIT_URL } from "@/lib/site";
import { countByType, getAllVulns, getContributors, getStats, getTopDs } from "@/lib/vulns";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langOf(params);
  return { alternates: alternates(lang, "/") };
}

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params);
  const d = getDict(lang);
  const t = d.home;
  const stats = getStats();
  const latest = getAllVulns().map((v) => localizeVuln(v, lang));
  const top = getTopDs(10).map((v) => localizeVuln(v, lang));
  const types = countByType();
  const people = getContributors(5);
  const dumb = stats.dumbestOfYear ? localizeVuln(stats.dumbestOfYear, lang) : null;

  return (
    <div className="space-y-10">
      <section aria-labelledby="hero-title" className="hero hero-with-tiles px-6 py-7 sm:px-10 sm:py-9">
        <div className="hero-content grid gap-7 lg:grid-cols-[1.35fr_1fr] lg:items-center">
          <div>
            <p className="eyebrow" lang="en">{t.eyebrow}</p>
            <h1 id="hero-title" className="mt-2 text-3xl font-extrabold tracking-tight sm:text-[2.6rem] sm:leading-[1.1]">
              LVE <span className="text-[#9cc9ff]">{t.title}</span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/80 sm:text-base sm:leading-7">{t.heroBody}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <ExternalLink href={SUBMIT_URL} className="btn-on-hero">+ {t.submit} ↗</ExternalLink>
              <Link href={lp(lang, "/vulns")} className="btn-hero">{t.browse} →</Link>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3" role="group" aria-label={t.stats.statsAria}>
            <div className="glass min-w-0 px-3 py-3 sm:px-4">
              <p className="truncate text-[11px] font-medium uppercase tracking-wider text-white/70">{t.stats.total}</p>
              <p className="mt-1 text-2xl font-extrabold leading-none sm:text-3xl">{stats.total}</p>
            </div>
            <div className="glass min-w-0 px-3 py-3 sm:px-4">
              <p className="truncate text-[11px] font-medium uppercase tracking-wider text-white/70">{t.stats.avg}</p>
              <p className="mt-1 text-2xl font-extrabold leading-none sm:text-3xl">{stats.averageDs.toFixed(1)}</p>
            </div>
            <div className="glass min-w-0 px-3 py-3 sm:px-4">
              <p className="truncate text-[11px] font-medium uppercase tracking-wider text-white/70">
                {stats.year ? fmt(t.stats.dumbest, { year: stats.year }) : t.stats.dumbestFallback}
              </p>
              <p className="mt-1 text-2xl font-extrabold leading-none sm:text-3xl">{dumb ? `DS ${dumb.dumbnessScore}` : "—"}</p>
              {dumb && (
                <Link href={lp(lang, `/vulns/${dumb.id}`)} title={`${dumb.id} ${dumb.title}`} className="mt-1.5 block text-xs text-white/75 no-underline hover:text-white">
                  <span className="block font-mono">{dumb.id}</span>
                  <span className="line-clamp-2 leading-snug">{dumb.title}</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="latest-title" className="panel min-w-0">
        <div className="panel-title">
          <h2 id="latest-title" className="text-inherit">{t.latest}{t.latestEn ? <> <small className="ml-1" lang="en">· {t.latestEn}</small></> : null}</h2>
          {stats.total > 0 && <Link href={lp(lang, "/vulns")} className="text-xs font-medium text-neon no-underline hover:underline">{fmt(d.common.viewAll, { n: stats.total })}</Link>}
        </div>
        {latest.length === 0 ? (
          <div className="p-4"><SubmitCta lang={lang} empty compact /></div>
        ) : (
          <Suspense fallback={<p className="px-5 py-4 text-sm text-muted">{d.common.loading}</p>}>
            <PagedRecordTable rows={latest} lang={lang} caption={t.latestCaption} pageSize={10} param="page" />
          </Suspense>
        )}
      </section>

      <div className="grid items-stretch gap-6 lg:grid-cols-3" aria-label={d.a11y.sidebar}>
        <section aria-labelledby="top-title" className="panel flex h-full min-w-0 flex-col">
          <div className="panel-title">
            <h2 id="top-title" className="text-inherit">{t.topTitle}</h2>
            <small>{t.topSub}</small>
          </div>
          <ol className="flex-1">
            {top.map((v, i) => (
              <li key={v.id} className="row-hover flex items-center gap-2 border-b border-line/70 px-3 py-1.5 last:border-b-0 sm:px-4">
                <span className="w-4 shrink-0 text-right font-mono text-[11px] text-muted tabular-nums">{i + 1}</span>
                <Link href={lp(lang, `/vulns/${v.id}`)} title={`${v.id} ${v.title}`} className="min-w-0 flex-1 truncate text-[13px] font-medium text-fg no-underline hover:text-neon">{v.title}</Link>
                <DsBadge score={v.dumbnessScore} lang={lang} showLabel={false} />
              </li>
            ))}
            {top.length === 0 && <li className="px-5 py-6 text-center text-sm text-muted">—</li>}
          </ol>
        </section>

        <section aria-labelledby="ppl-title" className="panel flex h-full min-w-0 flex-col">
          <div className="panel-title">
            <h2 id="ppl-title" className="text-inherit">{t.contributors}</h2>
            <Link href={lp(lang, "/hall-of-fame")} className="text-xs font-medium text-neon no-underline hover:underline">{t.contributorsAll}</Link>
          </div>
          <div className="flex flex-1 flex-col">
            {people.length > 0 && (
              <ul className="space-y-2 px-4 py-4">
                {people.map((p) => (
                  <li key={p.submitter}>
                    <ExternalLink
                      href={`https://github.com/${encodeURIComponent(p.submitter)}`}
                      title={`${p.submitter} · ${fmt(d.hof.entries, { n: p.count })}`}
                      className="flex items-center gap-3 rounded-lg border border-line bg-panel-2/50 px-3 py-2 text-sm text-fg no-underline transition-colors hover:border-neon hover:text-neon"
                    >
                      <Avatar handle={p.submitter} example={p.example} size={32} />
                      <span className="min-w-0 flex-1 truncate font-mono text-[13px]">{p.submitter}</span>
                      <span className="shrink-0 font-mono text-xs text-muted">{fmt(d.hof.entries, { n: p.count })}</span>
                    </ExternalLink>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-auto border-t border-line px-4 py-4">
              <p className="text-sm font-semibold text-fg">{t.becomeContributor}</p>
              <p className="mt-1 text-xs leading-5 text-muted">{t.becomeContributorBody}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <ExternalLink href={SUBMIT_URL} className="btn-primary px-3 py-1.5 text-xs">{t.becomeContributorCta} ↗</ExternalLink>
                <Link href={lp(lang, "/hall-of-fame")} className="btn-ghost px-3 py-1.5 text-xs">{t.contributorsAll}</Link>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="types-title" className="panel flex h-full min-w-0 flex-col">
          <div className="panel-title"><h2 id="types-title" className="text-inherit">{d.common.byType}</h2></div>
          <ul className="flex flex-1 flex-col justify-evenly p-3">
            {types.map((x) => (
              <li key={x.type}>
                <Link href={`${lp(lang, "/vulns")}?type=${encodeURIComponent(x.type)}`} className="row-hover flex items-center justify-between rounded-lg px-3 py-1.5 text-sm text-fg no-underline hover:text-neon">
                  <span>{typeLabel(x.type, lang)}</span>
                  <span className="rounded-full bg-panel-2 px-2 py-0.5 font-mono text-xs text-muted">{x.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <HowItWorks lang={lang} />
      <SubmitCta lang={lang} />
    </div>
  );
}
