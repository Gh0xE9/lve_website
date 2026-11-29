import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LevelBadge } from "@/components/LevelBadge";
import { DsBreakdown } from "@/components/DsBreakdown";
import { ExternalLink } from "@/components/ExternalLink";
import { Submitter } from "@/components/Submitter";
import { SubmitCta } from "@/components/SubmitCta";
import { ExampleTag } from "@/components/TypeTag";
import { Markdown } from "@/components/Markdown";
import { VerdictChip } from "@/components/VerdictChip";
import { dsMeta } from "@/lib/ds";
import { LOCALES, alternates, fmt, getDict, langOf, lp } from "@/lib/i18n";
import { localizeVuln, locMetrics, typeLabel } from "@/lib/localize";
import { MAX_POINTS, type DsMetrics } from "@/lib/scoring";
import type { VulnLocation } from "@/lib/types";
import { markdownPlainText, sanitizeHref } from "@/lib/markdown";
import { formatDate, getAllVulns, getVuln } from "@/lib/vulns";

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.flatMap((lang) => getAllVulns().map((v) => ({ lang, id: v.id })));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const lang = await langOf(params);
  const raw = getVuln(id);
  if (!raw) return { title: "404" };
  const v = localizeVuln(raw, lang);
  const desc = markdownPlainText(v.summary || v.description).slice(0, 150);
  const img = lp(lang, "/opengraph-image");
  return {
    title: `${v.id} ${v.title}`,
    description: desc,
    alternates: alternates(lang, `/vulns/${v.id}`),
    openGraph: { title: `${v.id} · ${v.title}`, description: desc, type: "article", images: [img] },
    twitter: { card: "summary_large_image", title: `${v.id} · ${v.title}`, description: desc, images: [img] },
  };
}

function safeHttpsUrl(u: string | null | undefined): string | null {
  const url = sanitizeHref(u);
  return url && url.startsWith("https:") ? url : null;
}

function safeGithubUrl(u: string | null | undefined): string | null {
  const url = safeHttpsUrl(u);
  if (!url) return null;
  try {
    return new URL(url).hostname === "github.com" ? url : null;
  } catch {
    return null;
  }
}

function cweUrl(cwe: string): string | null {
  const m = cwe.match(/CWE-(\d+)/i);
  return m ? `https://cwe.mitre.org/data/definitions/${m[1]}.html` : null;
}

function shortSha(sha: string): string {
  return sha.length > 12 ? sha.slice(0, 7) : sha;
}

function commitUrl(permalink: string | null | undefined, sha: string | null | undefined): string | null {
  if (!sha) return null;
  const url = safeGithubUrl(permalink);
  if (!url) return null;
  const m = url.match(/^https:\/\/github\.com\/([^/]+)\/([^/]+)\//);
  return m ? `https://github.com/${m[1]}/${m[2]}/commit/${sha}` : null;
}

function locationLabel(loc: VulnLocation): string {
  return loc.lines ? `${loc.file} ${loc.lines}` : loc.file;
}

function InfoIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true" className="shrink-0 text-muted">
      <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.3" />
      <path d="M8 7.2v4M8 4.6v.1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function LinkIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" className="mt-1 shrink-0 text-muted">
      <path d="M6.5 9.5l3-3M7 4.5l.9-.9a2.5 2.5 0 013.5 3.5l-.9.9M9 11.5l-.9.9a2.5 2.5 0 01-3.5-3.5l.9-.9" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export default async function VulnPage({ params }: { params: Promise<{ lang: string; id: string }> }) {
  const { id } = await params;
  const lang = await langOf(params);
  const raw = getVuln(id);
  if (!raw) notFound();
  const v = localizeVuln(raw, lang);
  const d = getDict(lang);
  const t = d.detail;
  const m = dsMeta(v.dumbnessScore);

  const all = getAllVulns().slice().sort((a, b) => a.id.localeCompare(b.id));
  const idx = all.findIndex((x) => x.id === v.id);
  const prev = idx > 0 ? localizeVuln(all[idx - 1], lang) : null;
  const next = idx < all.length - 1 ? localizeVuln(all[idx + 1], lang) : null;
  const issue = safeGithubUrl(v.issueUrl);
  const locations = (v.locations && v.locations.length ? v.locations : v.location ? [v.location] : []).filter((loc) => safeHttpsUrl(loc.permalink));
  const refs = (v.references ?? []).filter((r) => safeHttpsUrl(r.url));
  const cweHref = v.cwe ? cweUrl(v.cwe) : null;
  const shaLink = commitUrl(v.location?.permalink ?? v.sourceUrl, v.affectedCommit);
  const summary = v.summary || v.description;
  const why = v.whyHarmless?.length ? v.whyHarmless : [];
  const metrics = v.metrics as DsMetrics | null;
  const metricList = locMetrics(lang);
  const sourceLabel = v.source === "audit" ? t.sourceAudit : t.sourceIssue;
  const dsText = v.dsPoints != null ? `S = ${v.dsPoints} / ${MAX_POINTS}` : null;

  return (
    <article className="space-y-5">
      <nav aria-label="breadcrumb" className="text-xs text-muted">
        <Link href={lp(lang)} className="text-muted no-underline hover:text-neon">{t.home}</Link>
        <span className="mx-2">/</span>
        <Link href={lp(lang, "/vulns")} className="text-muted no-underline hover:text-neon">{t.registry}</Link>
        <span className="mx-2">/</span>
        <span className="font-mono text-fg">{v.id}</span>
      </nav>

      <header>
        <ul aria-label={t.tagsAria} className="m-0 flex list-none flex-wrap gap-2 p-0">
          <li className="chip">{sourceLabel}</li>
          <li className="chip">{typeLabel(v.type, lang)}</li>
          <li className="chip font-mono">{v.id}</li>
          {v.example && <li><ExampleTag lang={lang} /></li>}
        </ul>
        <h1 className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-xl font-bold leading-snug tracking-tight sm:text-2xl">
          <LevelBadge score={v.dumbnessScore} lang={lang} />
          <span className="min-w-0 break-words">{v.title}</span>
          <span className="font-mono text-base font-medium text-muted">({v.id})</span>
        </h1>
        {v.oneLiner ? <p className="mt-2 text-xs italic text-muted"><Markdown text={v.oneLiner} inline /></p> : null}

        <dl className="mt-5 grid gap-px overflow-hidden rounded-[10px] border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          <div className="bg-panel px-4 py-3">
            <dt className="label-mono">{t.metaId}</dt>
            <dd className="mt-1 font-mono text-sm font-semibold text-neon">{v.id}</dd>
          </div>
          <div className="bg-panel px-4 py-3">
            <dt className="label-mono">{t.metaVerdict}</dt>
            <dd className="mt-1"><VerdictChip verdict={v.verdict} lang={lang} /></dd>
          </div>
          <div className="bg-panel px-4 py-3">
            <dt className="label-mono">{t.metaAffected}</dt>
            <dd className="mt-1 break-words text-sm text-fg">
              {markdownPlainText(v.product) || v.product}
              {v.affectedVersion ? <span className="text-muted"> · {markdownPlainText(v.affectedVersion) || v.affectedVersion}</span> : null}
              {v.affectedCommit && (
                <>
                  {" · "}
                  {shaLink ? <ExternalLink href={shaLink} className="font-mono text-neon">{shortSha(v.affectedCommit)}</ExternalLink> : <span className="font-mono">{shortSha(v.affectedCommit)}</span>}
                </>
              )}
            </dd>
          </div>
          <div className="bg-panel px-4 py-3">
            <dt className="label-mono">{t.metaPublished}</dt>
            <dd className="mt-1 font-mono text-sm text-fg">{formatDate(v.createdAt)}</dd>
          </div>
        </dl>
      </header>

      {v.example && (
        <p role="note" className="notice-box rounded-xl px-4 py-3 text-sm leading-6">{t.exampleNote}</p>
      )}

      <div className="grid items-stretch gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(22rem,26rem)]">
        <div className="panel flex h-full min-w-0 flex-col">
          <section aria-labelledby="d-summary" className="px-5 py-5">
            <h2 id="d-summary" className="border-l-4 border-neon pl-3 text-base font-bold text-fg">{t.summary}</h2>
            <Markdown className="mt-3" text={summary} />
          </section>

          {why.length > 0 && (
            <section aria-labelledby="d-why-h" className="border-t border-line px-5 py-5">
              <h2 id="d-why-h" className="border-l-4 border-neon pl-3 text-base font-bold text-fg">{t.whyHarmless}</h2>
              <ol className="mt-3 list-decimal space-y-2 pl-6 text-[15px] leading-7 text-fg/90 marker:font-mono marker:text-muted">
                {why.map((item, i) => (
                  <li key={i} className="pl-1">
                    <Markdown className="prose-lve-tight" text={item} />
                  </li>
                ))}
              </ol>
            </section>
          )}

          {(v.reproduction || locations.length > 0) && (
            <section aria-labelledby="d-loc" className="border-t border-line px-5 py-5">
              <h2 id="d-loc" className="border-l-4 border-neon pl-3 text-base font-bold text-fg">{t.locationTitle}</h2>
              {v.reproduction && <Markdown className="mt-3" text={v.reproduction} />}
              {locations.length > 0 && (
                <ul className="mt-3 m-0 list-none space-y-1.5 p-0">
                  {locations.map((loc) => (
                    <li key={loc.permalink} className="break-all">
                      <ExternalLink href={loc.permalink} className="font-mono text-[13px] text-neon">{locationLabel(loc)}</ExternalLink>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {v.vendorReply && (
            <section aria-labelledby="d-vendor" className="border-t border-line px-5 py-5">
              <h2 id="d-vendor" className="border-l-4 border-neon pl-3 text-base font-bold text-fg">{t.vendorReply}</h2>
              <div className="notice-quote m-0 mt-3 rounded-r-xl px-4 py-3"><Markdown className="prose-lve-tight" text={v.vendorReply} /></div>
            </section>
          )}

          {refs.length > 0 && (
            <section aria-labelledby="d-refs" className="border-t border-line px-5 py-5">
              <h2 id="d-refs" className="border-l-4 border-neon pl-3 text-base font-bold text-fg">{t.references}</h2>
              <ul className="mt-3 m-0 list-none space-y-2 p-0">
                {refs.map((r) => (
                  <li key={r.url} className="flex items-start gap-2 break-all text-sm">
                    <LinkIcon />
                    <ExternalLink href={r.url} className="text-neon">{r.title || r.url}</ExternalLink>
                  </li>
                ))}
                {issue && (
                  <li className="flex items-start gap-2 break-all text-sm">
                    <LinkIcon />
                    <ExternalLink href={issue} className="text-neon">{t.sourceLink}</ExternalLink>
                  </li>
                )}
              </ul>
            </section>
          )}
        </div>

        <aside className="flex h-full min-w-0 flex-col gap-5" aria-label={t.record}>
          <section className="panel" aria-labelledby="d-ds">
            <div className="px-5 pt-5">
              <h2 id="d-ds" className="text-sm font-semibold text-fg">{t.dsCard}</h2>
              <p className="mt-2 flex items-baseline gap-2">
                <span className="ds-fg text-5xl font-extrabold leading-none tabular-nums" data-tier={m.tier}>{v.dumbnessScore}</span>
                <span className="text-sm text-muted">/ 10 · {d.ds.tiers[m.tier]}{v.dsOverridden ? ` · ${t.adjusted}` : ""}</span>
              </p>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-line" role="img" aria-label={fmt(d.ds.meterLabel, { score: v.dumbnessScore })}>
                <div className="ds-bar h-full rounded-full" data-tier={m.tier} style={{ width: `${v.dumbnessScore * 10}%` }} />
              </div>
              <p className="mt-2 text-xs text-muted">{t.dsCardNote}</p>
            </div>
            {metrics ? (
              <ul className="m-0 mt-4 grid list-none grid-cols-2 gap-2 px-5 pb-4">
                {metricList.map((metric) => {
                  const level = metric.levels.find((l) => l.code === metrics[metric.key]);
                  if (!level) return null;
                  return (
                    <li key={metric.key} className="metric-box" title={level.why}>
                      <p className="flex items-center gap-1 text-xs text-muted">
                        <span className="truncate">{t.metricNames[metric.key]}</span>
                        <InfoIcon />
                      </p>
                      <p className="mt-1 break-words text-sm font-semibold leading-snug text-fg">{level.label}</p>
                      <p className="sr-only">{level.why}</p>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="px-5 py-4 text-xs text-muted">{t.legacyMetrics}</p>
            )}
            {v.dsVector && (
              <p className="border-t border-line px-5 py-3 text-[11px] leading-5 text-muted">
                <span className="mr-1 font-semibold">{t.vectorHeading}</span>
                <code className="break-all font-mono">{v.dsVector}</code>
                {dsText && <span className="ml-1 font-mono">{dsText}</span>}
              </p>
            )}
          </section>

          <section className="panel" aria-labelledby="d-cwe">
            <h2 id="d-cwe" className="sr-only">{t.cweTable}</h2>
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-panel-2/60">
                  <th scope="col" className="th">{t.cweId}</th>
                  <th scope="col" className="th">{t.cweName}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="px-4 py-3 font-mono text-[13px]">
                    {v.cwe ? (cweHref ? <ExternalLink href={cweHref} className="text-neon" title={t.cweHint}>{v.cwe}</ExternalLink> : v.cwe) : "—"}
                  </td>
                  <td className="px-4 py-3">{typeLabel(v.type, lang)}</td>
                </tr>
              </tbody>
            </table>
          </section>

          <section className="panel flex flex-1 flex-col px-5 py-4" aria-labelledby="d-sub">
            <h2 id="d-sub" className="text-sm font-semibold text-fg">{t.submitCard}</h2>
            <div className="mt-2"><Submitter handle={v.submitter} example={v.example} size={28} /></div>
            <Link href={lp(lang, "/scoring")} className="mt-3 inline-block text-xs font-medium text-neon no-underline hover:underline">{t.viewScoring}</Link>
          </section>
        </aside>
      </div>

      <details className="group">
        <summary className="cursor-pointer select-none text-sm font-medium text-neon">{t.detailsToggle}</summary>
        <div className="mt-3"><DsBreakdown v={v} lang={lang} /></div>
      </details>

      <nav aria-label="prev next" className="grid gap-3 sm:grid-cols-2">
        {prev ? (
          <Link href={lp(lang, `/vulns/${prev.id}`)} className="panel card-link block px-5 py-4 no-underline">
            <span className="label-mono">← {t.prev}</span>
            <span className="mt-1 block font-mono text-sm text-neon">{prev.id}</span>
            <span className="block truncate text-sm text-fg">{prev.title}</span>
          </Link>
        ) : <span />}
        {next ? (
          <Link href={lp(lang, `/vulns/${next.id}`)} className="panel card-link block px-5 py-4 text-right no-underline">
            <span className="label-mono">{t.next} →</span>
            <span className="mt-1 block font-mono text-sm text-neon">{next.id}</span>
            <span className="block truncate text-sm text-fg">{next.title}</span>
          </Link>
        ) : <span />}
      </nav>

      <SubmitCta lang={lang} title={t.ctaTitle} />
    </article>
  );
}
