import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DsBadge, DsMeter } from "@/components/DsBadge";
import { DsBreakdown } from "@/components/DsBreakdown";
import { ExternalLink } from "@/components/ExternalLink";
import { Submitter } from "@/components/Submitter";
import { SubmitCta } from "@/components/SubmitCta";
import { ExampleTag, TypeTag } from "@/components/TypeTag";
import { dsMeta } from "@/lib/ds";
import { LOCALES, alternates, fmt, getDict, langOf, lp } from "@/lib/i18n";
import { localizeVuln } from "@/lib/localize";
import { MAX_POINTS } from "@/lib/scoring";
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
  const desc = v.description.replace(/\s+/g, " ").slice(0, 150);
  const img = lp(lang, "/opengraph-image");
  return {
    title: `${v.id} ${v.title}`,
    description: desc,
    alternates: alternates(lang, `/vulns/${v.id}`),
    openGraph: { title: `${v.id} · ${v.title}`, description: desc, type: "article", images: [img] },
    twitter: { card: "summary_large_image", title: `${v.id} · ${v.title}`, description: desc, images: [img] },
  };
}

function safeGithubUrl(u: string | null | undefined): string | null {
  if (!u) return null;
  try {
    const url = new URL(u);
    return url.protocol === "https:" && url.hostname === "github.com" ? url.toString() : null;
  } catch {
    return null;
  }
}

function Meta({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-line/70 px-5 py-3.5 last:border-b-0">
      <dt className="label-mono">{k}</dt>
      <dd className="mt-1 break-words text-sm text-fg">{children}</dd>
    </div>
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
  const sourceCode = safeGithubUrl(v.sourceUrl);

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
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-2xl font-bold tracking-tight sm:text-3xl">{v.id}</span>
          <DsBadge score={v.dumbnessScore} lang={lang} />
          <TypeTag type={v.type} lang={lang} />
          {v.example && <ExampleTag lang={lang} />}
        </div>
        <h1 className="mt-3 max-w-4xl text-2xl font-bold leading-snug tracking-tight sm:text-3xl">{v.title}</h1>
        <p className="mt-1 text-sm text-white/75">{v.product}</p>
        {v.dsVector && (
          <p className="mt-4 text-xs text-white/70">
            <span className="mr-2 font-semibold uppercase tracking-wider">{t.vectorHeading}</span>
            <code className="break-all rounded-md border border-white/20 bg-black/25 px-2 py-1 font-mono text-white">{v.dsVector}</code>
          </p>
        )}
      </header>

      {v.example && (
        <p role="note" className="rounded-xl border border-amber/40 bg-amber/10 px-4 py-3 text-sm leading-6 text-amber">{t.exampleNote}</p>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,22rem)]">
        <div className="min-w-0 space-y-6">
          <section className="panel" aria-labelledby="d-desc">
            <h2 id="d-desc" className="panel-title">{t.description}</h2>
            <p className="measure whitespace-pre-wrap break-words px-5 py-4 text-[15px] leading-7 text-fg/90">{v.description}</p>
          </section>

          <DsBreakdown v={v} lang={lang} />

          {v.reproduction && (
            <section className="panel" aria-labelledby="d-repro">
              <h2 id="d-repro" className="panel-title">{t.reproduction}</h2>
              <p className="measure whitespace-pre-wrap break-words px-5 py-4 text-[15px] leading-7 text-fg/90">{v.reproduction}</p>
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
        </div>

        <aside className="min-w-0 self-start lg:sticky lg:top-24">
          <section className="panel" aria-labelledby="d-meta">
            <h2 id="d-meta" className="panel-title">{t.record}</h2>
            <dl>
              <Meta k={t.labels.id}><span className="font-mono font-semibold text-neon">{v.id}</span></Meta>
              <Meta k={t.labels.product}>{v.product}</Meta>
              <Meta k={t.labels.type}><TypeTag type={v.type} lang={lang} /></Meta>
              <Meta k={t.labels.ds}>
                <div className="flex items-baseline gap-2">
                  <span className={`text-3xl font-extrabold leading-none ${m.text}`}>{v.dumbnessScore}</span>
                  <span className="text-xs text-muted">{fmt(t.dsOf, { n: 10 })} · {d.ds.tiers[m.tier]}{v.dsOverridden ? ` · ${t.adjusted}` : ""}</span>
                </div>
                <div className="mt-2"><DsMeter score={v.dumbnessScore} lang={lang} /></div>
              </Meta>
              {v.dsVector && (
                <Meta k={t.labels.vector}>
                  <code className="break-all font-mono text-xs">{v.dsVector}</code>
                  <div className="mt-1 font-mono text-xs text-muted">S = {v.dsPoints} / {MAX_POINTS}</div>
                </Meta>
              )}
              <Meta k={t.labels.submitter}><Submitter handle={v.submitter} example={v.example} size={28} /></Meta>
              <Meta k={t.labels.created}><span className="font-mono text-xs">{formatDate(v.createdAt)}</span></Meta>
              <Meta k={t.labels.source}>
                {issue || sourceCode ? (
                  <span className="flex flex-col items-start gap-1">
                    {issue && <ExternalLink href={issue} className="text-neon">{t.sourceLink}</ExternalLink>}
                    {sourceCode && <ExternalLink href={sourceCode} className="text-neon">{t.sourceCodeLink}</ExternalLink>}
                  </span>
                ) : (
                  <span className="text-muted">{v.example ? t.sourceExample : t.sourceNone}</span>
                )}
              </Meta>
            </dl>
          </section>
        </aside>
      </div>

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
