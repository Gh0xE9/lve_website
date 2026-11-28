import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DsBadge } from "@/components/DsBadge";
import { DsBreakdown } from "@/components/DsBreakdown";
import { ExternalLink } from "@/components/ExternalLink";
import { Submitter } from "@/components/Submitter";
import { SubmitCta } from "@/components/SubmitCta";
import { ExampleTag, TypeTag } from "@/components/TypeTag";
import { VerdictChip } from "@/components/VerdictChip";
import { dsMeta } from "@/lib/ds";
import { LOCALES, alternates, fmt, getDict, langOf, lp } from "@/lib/i18n";
import { localizeVuln } from "@/lib/localize";
import { MAX_POINTS } from "@/lib/scoring";
import type { VulnLocation } from "@/lib/types";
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
  const desc = (v.summary || v.description).replace(/\s+/g, " ").slice(0, 150);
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
  if (!u) return null;
  try {
    const url = new URL(u);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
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

  return (
    <article className="space-y-6">
      <nav aria-label="breadcrumb" className="text-xs text-muted">
        <Link href={lp(lang)} className="text-muted no-underline hover:text-neon">{t.home}</Link>
        <span className="mx-2">/</span>
        <Link href={lp(lang, "/vulns")} className="text-muted no-underline hover:text-neon">{t.registry}</Link>
        <span className="mx-2">/</span>
        <span className="font-mono text-fg">{v.id}</span>
      </nav>

      <header className="hero px-6 py-7 sm:px-10 sm:py-9">
        <div className="hero-shapes" aria-hidden="true"><i /><i /><i /><i /></div>
        <div className="hero-content">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-2xl font-bold tracking-tight sm:text-3xl">{v.id}</span>
            <VerdictChip verdict={v.verdict} lang={lang} onDark />
            <DsBadge score={v.dumbnessScore} lang={lang} onDark />
            <TypeTag type={v.type} lang={lang} onDark />
            {v.example && <ExampleTag lang={lang} onDark />}
          </div>
          <h1 className="mt-3 max-w-4xl text-2xl font-bold leading-snug tracking-tight sm:text-3xl">{v.title}</h1>
          {v.oneLiner ? <p className="mt-2 max-w-3xl text-sm italic leading-6 text-white/70">{v.oneLiner}</p> : null}
          <p className="mt-3 text-sm text-white/75">{t.published} <span className="font-mono">{formatDate(v.createdAt)}</span></p>
        </div>
      </header>

      {v.example && (
        <p role="note" className="rounded-xl border border-amber/40 bg-amber/10 px-4 py-3 text-sm leading-6 text-amber">{t.exampleNote}</p>
      )}

      <section className="panel" aria-labelledby="d-info">
        <h2 id="d-info" className="panel-title">{t.record}</h2>
        <dl className="info-table">
          <div>
            <dt>{t.labels.product}</dt>
            <dd>{v.product}</dd>
          </div>
          <div>
            <dt>{t.labels.affected}</dt>
            <dd>
              {v.affectedVersion ?? "—"}
              {v.affectedCommit && (
                <>
                  {" · "}
                  {shaLink ? (
                    <ExternalLink href={shaLink} className="font-mono text-neon">{shortSha(v.affectedCommit)}</ExternalLink>
                  ) : (
                    <span className="font-mono">{shortSha(v.affectedCommit)}</span>
                  )}
                </>
              )}
            </dd>
          </div>
          <div>
            <dt>{t.labels.type}</dt>
            <dd className="flex flex-wrap items-center gap-2">
              <TypeTag type={v.type} lang={lang} />
              {v.cwe && (
                cweHref ? (
                  <ExternalLink href={cweHref} className="font-mono text-sm text-neon" title={t.cweHint}>{v.cwe}</ExternalLink>
                ) : (
                  <span className="font-mono text-sm" title={t.cweHint}>{v.cwe}</span>
                )
              )}
            </dd>
          </div>
          <div>
            <dt>{t.labels.location}</dt>
            <dd>
              {locations.length === 0 ? (
                <span className="text-muted">—</span>
              ) : (
                <ul className="m-0 flex list-none flex-col items-start gap-1 p-0">
                  {locations.map((loc) => (
                    <li key={loc.permalink}>
                      <ExternalLink href={loc.permalink} className="font-mono text-[13px] text-neon">{locationLabel(loc)}</ExternalLink>
                    </li>
                  ))}
                </ul>
              )}
            </dd>
          </div>
          <div>
            <dt>{t.labels.submitter}</dt>
            <dd><Submitter handle={v.submitter} example={v.example} size={28} /></dd>
          </div>
          <div>
            <dt>{t.labels.source}</dt>
            <dd>
              {v.source === "audit" ? t.sourceAudit : t.sourceIssue}
              {issue && (
                <>
                  {" · "}
                  <ExternalLink href={issue} className="text-neon">{t.sourceLink}</ExternalLink>
                </>
              )}
            </dd>
          </div>
        </dl>
      </section>

      <section className="panel" aria-labelledby="d-summary">
        <h2 id="d-summary" className="panel-title">{t.summary}</h2>
        <p className="measure whitespace-pre-wrap break-words px-5 py-4 text-[15px] leading-7 text-fg/90">{summary}</p>
      </section>

      {why.length > 0 && (
        <section className="panel" aria-labelledby="d-why-h">
          <h2 id="d-why-h" className="panel-title">{t.whyHarmless}</h2>
          <ul className="measure m-0 list-disc px-5 py-4 pl-10 text-[15px] leading-7 text-fg/90">
            {why.map((item) => (
              <li key={item} className="mb-2 last:mb-0">{item}</li>
            ))}
          </ul>
        </section>
      )}

      {(v.reproduction || locations.length > 0) && (
        <section className="panel" aria-labelledby="d-look">
          <h2 id="d-look" className="panel-title">{t.look}</h2>
          {v.reproduction && (
            <p className="measure whitespace-pre-wrap break-words px-5 pt-4 text-[15px] leading-7 text-fg/90">{v.reproduction}</p>
          )}
          {locations.length > 0 && (
            <ul className="m-0 list-none px-5 py-4">
              {locations.map((loc) => (
                <li key={`look-${loc.permalink}`} className="mb-1">
                  <ExternalLink href={loc.permalink} className="font-mono text-sm text-neon">{locationLabel(loc)}</ExternalLink>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {v.vendorReply && (
        <section className="panel" aria-labelledby="d-vendor">
          <h2 id="d-vendor" className="panel-title">{t.vendorReply}</h2>
          <blockquote className="measure m-5 whitespace-pre-wrap break-words rounded-r-xl border-l-4 border-amber bg-amber/5 px-4 py-3 text-[15px] leading-7 text-fg/90">
            {v.vendorReply}
          </blockquote>
        </section>
      )}

      <DsBreakdown v={v} lang={lang} />
      {v.dsVector && (
        <p className="-mt-4 px-1 text-xs text-muted">
          <span className="mr-2 font-semibold uppercase tracking-wider">{t.vectorHeading}</span>
          <code className="break-all font-mono">{v.dsVector}</code>
          {v.dsPoints != null && <span className="ml-2 font-mono">S = {v.dsPoints} / {MAX_POINTS}</span>}
          <span className="ml-2">{fmt(t.dsOf, { n: 10 })} · {d.ds.tiers[m.tier]}{v.dsOverridden ? ` · ${t.adjusted}` : ""}</span>
        </p>
      )}
      {refs.length > 0 && (
        <section className="panel" aria-labelledby="d-refs">
          <h2 id="d-refs" className="panel-title">{t.references}</h2>
          <ul className="m-0 list-none px-5 py-4">
            {refs.map((r) => (
              <li key={r.url} className="mb-2 last:mb-0">
                <ExternalLink href={r.url} className="text-sm text-neon">{r.title || r.url}</ExternalLink>
              </li>
            ))}
          </ul>
        </section>
      )}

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
