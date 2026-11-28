import type { Metadata } from "next";
import Link from "next/link";
import { DsBadge } from "@/components/DsBadge";
import { ExternalLink } from "@/components/ExternalLink";
import { RecordTable } from "@/components/RecordTable";
import { Avatar } from "@/components/Submitter";
import { SubmitCta } from "@/components/SubmitCta";
import { alternates, fmt, getDict, langOf, lp } from "@/lib/i18n";
import { localizeVuln } from "@/lib/localize";
import { getBaffling, getContributors, getDumbestEver } from "@/lib/vulns";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langOf(params);
  const t = getDict(lang).hof;
  return { title: t.metaTitle, description: t.metaDesc, alternates: alternates(lang, "/hall-of-fame") };
}

const MEDAL = ["from-amber/30 to-amber/5 ring-amber/50", "from-slate-300/25 to-slate-300/5 ring-slate-300/40", "from-orange-400/25 to-orange-400/5 ring-orange-400/40"];

export default async function HallOfFamePage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params);
  const d = getDict(lang);
  const t = d.hof;
  const dumbest = getDumbestEver(10).map((v) => localizeVuln(v, lang));
  const baffling = getBaffling(10).map((v) => localizeVuln(v, lang));
  const people = getContributors(12);
  const firstAt = people.length ? people.reduce((a, b) => (a.firstAt <= b.firstAt ? a : b)).submitter : null;
  const maxDs = people.length ? people.reduce((a, b) => (a.maxDs >= b.maxDs ? a : b)).submitter : null;

  return (
    <div className="space-y-10">
      <header>
        <p className="eyebrow">{t.eyebrow}</p>
        <h1 className="h-page mt-1">{t.title}</h1>
        <p className="measure mt-2 text-sm leading-6 text-muted sm:text-base">{t.intro}</p>
      </header>

      <section aria-labelledby="h-people">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="h-people" className="h-section">🏆 {t.contributors}</h2>
          <p className="text-sm text-muted">{t.contributorsSub}</p>
        </div>
        {people.length === 0 ? (
          <SubmitCta lang={lang} title={t.joinTitle} body={t.joinBody} />
        ) : (
          <ol className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label={t.contributorsAria}>
            {people.map((p, i) => {
              const top = localizeVuln(p.top, lang);
              return (
                <li key={p.submitter} className="panel card-link relative p-5">
                  {i < 3 && (
                    <span className={`absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br text-xs font-extrabold ring-1 ${MEDAL[i]}`}>{i + 1}</span>
                  )}
                  <div className="flex items-center gap-3">
                    <Avatar handle={p.submitter} example={p.example} size={48} />
                    <div className="min-w-0">
                      {p.example ? (
                        <p className="truncate font-mono text-sm font-semibold text-fg">{p.submitter}</p>
                      ) : (
                        <ExternalLink href={`https://github.com/${encodeURIComponent(p.submitter)}`} className="block truncate font-mono text-sm font-semibold text-fg no-underline hover:text-neon" title={d.common.github}>
                          @{p.submitter} ↗
                        </ExternalLink>
                      )}
                      <p className="mt-0.5 text-xs text-muted">
                        {i >= 3 && <span className="mr-2 font-mono">#{i + 1}</span>}
                        {fmt(t.entries, { n: p.count })} · {fmt(t.avg, { n: p.averageDs.toFixed(1) })}
                      </p>
                    </div>
                  </div>
                  {(p.submitter === firstAt || p.submitter === maxDs) && (
                    <p className="mt-3 flex flex-wrap gap-2">
                      {p.submitter === firstAt && <span className="chip border-neon/40 bg-neon/10 text-neon">★ {t.badgeFirst}</span>}
                      {p.submitter === maxDs && <span className="chip border-ds-red/40 bg-ds-red/10 text-ds-red">▲ {t.badgeTop} {p.maxDs}</span>}
                    </p>
                  )}
                  <div className="mt-4 border-t border-line pt-3">
                    <p className="label-mono">{t.best}</p>
                    <Link href={lp(lang, `/vulns/${top.id}`)} className="mt-1 block text-sm font-medium leading-snug text-fg no-underline hover:text-neon">{top.title}</Link>
                    <p className="mt-1.5 flex items-center gap-2 text-xs"><span className="font-mono text-neon">{top.id}</span><DsBadge score={top.dumbnessScore} lang={lang} showLabel={false} /></p>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <section className="panel" aria-labelledby="h-dumb">
        <h2 id="h-dumb" className="panel-title"><span>{t.dumbest}</span><small>{t.dumbestSub}</small></h2>
        {dumbest.length === 0 ? (
          <div className="p-4"><SubmitCta lang={lang} empty compact /></div>
        ) : (
          <RecordTable rows={dumbest} lang={lang} caption={t.dumbest} showRank />
        )}
      </section>

      <section className="panel" aria-labelledby="h-baffle">
        <h2 id="h-baffle" className="panel-title"><span>💬 {t.baffling}</span><small>{t.bafflingSub}</small></h2>
        {baffling.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-muted">{t.bafflingEmpty}</p>
        ) : (
          <ol>
            {baffling.map((v, i) => (
              <li key={v.id} className="border-b border-line/70 px-5 py-4 last:border-b-0">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-sm text-muted tabular-nums">#{i + 1}</span>
                  <Link href={lp(lang, `/vulns/${v.id}`)} className="font-mono text-sm font-semibold text-neon no-underline hover:underline">{v.id}</Link>
                  <DsBadge score={v.dumbnessScore} lang={lang} />
                  <span className="text-sm text-muted">{v.product}</span>
                </div>
                <p className="mt-2 text-sm font-medium text-fg">{v.title}</p>
                <blockquote className="mt-2 whitespace-pre-wrap break-words rounded-r-xl border-l-4 border-amber bg-amber/5 px-4 py-2.5 text-[15px] leading-7 text-fg/90">
                  {v.vendorReply}
                </blockquote>
              </li>
            ))}
          </ol>
        )}
      </section>

      {people.length > 0 && <SubmitCta lang={lang} title={t.joinTitle} body={t.joinBody} compact />}
    </div>
  );
}
