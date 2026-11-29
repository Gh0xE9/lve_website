"use client";

import Link from "next/link";
import { DsBadge } from "@/components/DsBadge";
import { Markdown } from "@/components/Markdown";
import { ExternalLink } from "@/components/ExternalLink";
import { PagedList } from "@/components/PagedList";
import { RecordTable } from "@/components/RecordTable";
import { Avatar } from "@/components/Submitter";
import { SubmitCta } from "@/components/SubmitCta";
import { fmt, getDict, lp, type Locale } from "@/lib/i18n";
import { localizeVuln } from "@/lib/localize";
import type { SubmitterRank } from "@/lib/vulns";
import type { Vulnerability } from "@/lib/types";

const MEDAL = ["from-amber/30 to-amber/5 ring-amber/50", "from-slate-300/25 to-slate-300/5 ring-slate-300/40", "from-orange-400/25 to-orange-400/5 ring-orange-400/40"];

export function HofSections({
  lang,
  people,
  dumbest,
  baffling,
  firstAt,
  maxDs,
}: {
  lang: Locale;
  people: SubmitterRank[];
  dumbest: Vulnerability[];
  baffling: Vulnerability[];
  firstAt: string | null;
  maxDs: string | null;
}) {
  const d = getDict(lang);
  const t = d.hof;

  return (
    <>
      <section aria-labelledby="h-people">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="h-people" className="h-section">{t.contributors}</h2>
          <p className="text-sm text-muted">{t.contributorsSub}</p>
        </div>
        {people.length === 0 ? (
          <SubmitCta lang={lang} title={t.joinTitle} body={t.joinBody} />
        ) : (
          <PagedList
            items={people}
            lang={lang}
            pageSize={12}
            render={(pagePeople, start) => (
              <ol className="grid items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label={t.contributorsAria}>
                {pagePeople.map((p, i) => {
                  const rank = start + i;
                  const top = localizeVuln(p.top, lang);
                  return (
                    <li key={p.submitter} className="panel card-link relative flex h-full flex-col p-5">
                      {rank < 3 && (
                        <span className={`absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br text-xs font-extrabold ring-1 ${MEDAL[rank]}`}>{rank + 1}</span>
                      )}
                      <div className="flex items-center gap-3">
                        <Avatar handle={p.submitter} example={p.example} size={48} />
                        <div className="min-w-0">
                          {p.example ? (
                            <p className="truncate font-mono text-sm font-semibold text-fg">{p.submitter}</p>
                          ) : (
                            <ExternalLink href={`https://github.com/${encodeURIComponent(p.submitter)}`} className="block truncate font-mono text-sm font-semibold text-fg no-underline hover:text-neon" title={d.common.github}>
                              @{p.submitter}
                            </ExternalLink>
                          )}
                          <p className="mt-0.5 text-xs text-muted">
                            {rank >= 3 && <span className="mr-2 font-mono">#{rank + 1}</span>}
                            {fmt(t.entries, { n: p.count })} · {fmt(t.avg, { n: p.averageDs.toFixed(1) })}
                          </p>
                        </div>
                      </div>
                      {(p.submitter === firstAt || p.submitter === maxDs) && (
                        <p className="mt-3 flex flex-wrap gap-2">
                          {p.submitter === firstAt && <span className="chip border-neon/40 bg-neon/10 text-neon">{t.badgeFirst}</span>}
                          {p.submitter === maxDs && <span className="ds-chip" data-tier={p.maxDs >= 9 ? "absurd" : p.maxDs >= 7 ? "severe" : p.maxDs >= 4 ? "moderate" : "mild"}>{t.badgeTop} {p.maxDs}</span>}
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
          />
        )}
      </section>

      <section className="panel" aria-labelledby="h-dumb">
        <h2 id="h-dumb" className="panel-title"><span>{t.dumbest}</span><small>{t.dumbestSub}</small></h2>
        {dumbest.length === 0 ? (
          <div className="p-4"><SubmitCta lang={lang} empty compact /></div>
        ) : (
          <PagedList
            items={dumbest}
            lang={lang}
            pageSize={10}
            render={(rows, start) => <RecordTable rows={rows} lang={lang} caption={t.dumbest} showRank startRank={start} />}
          />
        )}
      </section>

      <section className="panel" aria-labelledby="h-baffle">
        <h2 id="h-baffle" className="panel-title"><span>{t.baffling}</span><small>{t.bafflingSub}</small></h2>
        {baffling.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-muted">{t.bafflingEmpty}</p>
        ) : (
          <PagedList
            items={baffling}
            lang={lang}
            pageSize={10}
            render={(rows, start) => (
              <ol>
                {rows.map((v, i) => (
                  <li key={v.id} className="border-b border-line/70 px-5 py-4 last:border-b-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono text-sm text-muted tabular-nums">#{start + i + 1}</span>
                      <Link href={lp(lang, `/vulns/${v.id}`)} className="font-mono text-sm font-semibold text-neon no-underline hover:underline">{v.id}</Link>
                      <DsBadge score={v.dumbnessScore} lang={lang} />
                      <span className="text-sm text-muted">{v.product}</span>
                    </div>
                    <p className="mt-2 text-sm font-medium text-fg">{v.title}</p>
                    <div className="notice-quote mt-2 rounded-r-xl px-4 py-2.5">
                      <Markdown className="prose-lve-tight" text={v.vendorReply ?? ""} />
                    </div>
                  </li>
                ))}
              </ol>
            )}
          />
        )}
      </section>
    </>
  );
}
