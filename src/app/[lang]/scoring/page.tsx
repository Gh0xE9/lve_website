import type { Metadata } from "next";
import Link from "next/link";
import { CalcSection } from "@/components/CalcSection";
import { DsBadge } from "@/components/DsBadge";
import { ExternalLink } from "@/components/ExternalLink";
import { tierOf } from "@/lib/ds";
import { alternates, fmt, getDict, langOf, lp } from "@/lib/i18n";
import { locMetrics } from "@/lib/localize";
import { DS_TABLE, DS_VERSION, MAX_POINTS, METRIC_GROUPS, METRIC_KEYS, WORKED_EXAMPLES, computeDs, formatVector } from "@/lib/scoring";
import { SUBMIT_URL } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langOf(params);
  const t = getDict(lang).scoring;
  return { title: t.metaTitle, description: fmt(t.metaDesc, { v: DS_VERSION }), alternates: alternates(lang, "/scoring") };
}

const TOC_KEYS = ["overview", "calculator", "formula", "metrics", "vector", "examples", "override"] as const;

export default async function ScoringPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params);
  const d = getDict(lang);
  const t = d.scoring;
  const metrics = locMetrics(lang);
  const sample = WORKED_EXAMPLES[1].metrics;
  const sampleRes = computeDs(sample);
  const lvl = (key: (typeof METRIC_KEYS)[number], code: string) => metrics.find((m) => m.key === key)!.levels.find((l) => l.code === code)!;

  return (
    <div className="prose-lve space-y-10">
      <header>
        <p className="eyebrow">{fmt(t.eyebrow, { v: DS_VERSION })}</p>
        <h1 className="h-page mt-1">{t.title}</h1>
        <p className="measure mt-3 text-fg/85">{t.intro}</p>
        <nav aria-label={t.tocAria} className="mt-5 flex flex-wrap gap-2">
          {TOC_KEYS.map((k) => (
            <a key={k} href={`#${k}`} className="chip text-fg no-underline transition-colors hover:border-neon hover:text-neon">{t.toc[k]}</a>
          ))}
        </nav>
      </header>

      <section id="overview" className="panel scroll-mt-24" aria-labelledby="ov-h">
        <h2 id="ov-h" className="panel-title">{t.overviewTitle}</h2>
        <div className="px-5 py-5">
          <ul className="mb-0! grid list-disc gap-x-10 gap-y-2 sm:grid-cols-2">
            {t.overview.map(([b, rest]) => (<li key={b}><strong>{b}</strong> {rest}</li>))}
          </ul>
        </div>
      </section>

      <section id="calculator" className="scroll-mt-24" aria-labelledby="calc-title">
        <h2 id="calc-title" className="h-section">{d.submit.calcTitle}</h2>
        <p className="measure mt-2 mb-5 text-sm text-muted sm:text-base">{d.submit.calcIntro}</p>
        <CalcSection lang={lang} />
      </section>

      <section id="formula" className="panel scroll-mt-24" aria-labelledby="fm-h">
        <h2 id="fm-h" className="panel-title">{t.formulaTitle}</h2>
        <div className="px-5 py-5">
          <p className="measure">{fmt(t.formulaIntro, { max: MAX_POINTS })}</p>
          <p className="my-3 rounded-xl border border-line bg-panel-2 px-4 py-3 font-mono text-sm text-fg">
            S = PR + IM + EX + PB + VB + FP + TG + DT + LC<br />
            DS = min( 10, 1 + ⌊ S / 2 ⌋ )
          </p>
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
              <caption className="sr-only">{t.tableAria}</caption>
              <thead>
                <tr className="border-b border-line">
                  <th scope="col" className="th">{t.totalS}</th>
                  {DS_TABLE.map((r) => (
                    <th key={r.ds} scope="col" className="px-3 py-2 font-mono text-xs font-semibold text-fg">{r.to === null ? `≥${r.from}` : `${r.from}–${r.to}`}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row" className="th">DS</th>
                  {DS_TABLE.map((r) => (
                    <td key={r.ds} className="px-3 py-3"><DsBadge score={r.ds} lang={lang} showLabel={false} /></td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <ul className="mt-4 mb-0! list-none pl-0!">
            {t.tierLines.map(([head, body, color]) => (
              <li key={head}><span className="ds-fg font-semibold" data-tier={tierOf(color) ?? "mild"}>{head}</span>: {body}</li>
            ))}
          </ul>
        </div>
      </section>

      <section id="metrics" className="scroll-mt-24" aria-labelledby="mt-h">
        <h2 id="mt-h" className="h-section mb-4">{t.metricsTitle}</h2>
        <div className="space-y-8">
          {METRIC_GROUPS.map((g) => (
            <div key={g.id}>
              <h3 className="mb-3 text-sm font-semibold tracking-wide text-muted uppercase">{lang === "en" ? g.titleEn : g.title}</h3>
              <div className="grid items-stretch gap-5 lg:grid-cols-2 xl:grid-cols-3">
                {g.keys.map((key) => {
                  const m = metrics.find((x) => x.key === key)!;
                  return (
                    <section key={m.key} className="panel flex h-full min-w-0 flex-col" aria-labelledby={`m-${m.key}`}>
                      <h4 id={`m-${m.key}`} className="panel-title">
                        <span><span className="mr-2 rounded-md bg-neon/12 px-1.5 py-0.5 font-mono text-xs font-bold text-neon">{m.key}</span>{m.name} <small className="ml-1">· {m.en}</small></span>
                        <small>{fmt(t.maxPts, { n: Math.max(...m.levels.map((l) => l.points)) })}</small>
                      </h4>
                      <p className="px-5 pt-4 text-sm text-fg/85">{m.question}</p>
                      <div className="mt-2 min-w-0 overflow-x-auto">
                        <table className="w-full border-collapse text-left text-sm">
                          <caption className="sr-only">{m.name}</caption>
                          <thead>
                            <tr className="border-b border-line">
                              <th scope="col" className="th w-16">{t.colCode}</th>
                              <th scope="col" className="th">{t.colLevel}</th>
                              <th scope="col" className="th w-14">{t.colPts}</th>
                            </tr>
                          </thead>
                          <tbody>
                            {m.levels.map((l) => (
                              <tr key={l.code} className="row-hover border-b border-line/70 align-top last:border-b-0">
                                <td className="px-4 py-2.5 font-mono font-bold text-neon">{l.code}</td>
                                <td className="px-4 py-2.5">
                                  <span className="font-medium text-fg">{l.label}</span>
                                  <span className="mt-1 block text-xs leading-5 text-muted">{l.why}</span>
                                </td>
                                <td className="px-4 py-2.5 font-mono tabular-nums text-fg">+{l.points}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </section>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-muted">{t.metricsNote}</p>
      </section>

      <section id="vector" className="panel scroll-mt-24" aria-labelledby="vc-h">
        <h2 id="vc-h" className="panel-title">{t.vectorTitle}</h2>
        <div className="px-5 py-5">
          <p className="measure">{t.vectorIntro}</p>
          <p className="my-3 break-all rounded-xl border border-line bg-panel-2 px-4 py-3 font-mono text-sm text-fg">{formatVector(sample)}</p>
          <ul>
            {METRIC_KEYS.filter((k) => sample[k]).map((k) => {
              const l = lvl(k, sample[k]!);
              return (<li key={k}><code>{k}:{l.code}</code> — {metrics.find((m) => m.key === k)!.name}: {l.label} (+{l.points})</li>);
            })}
          </ul>
          <p className="measure mb-0!">{fmt(t.vectorOutro, { s: sampleRes.points, ds: sampleRes.ds })}</p>
        </div>
      </section>

      <section id="examples" className="scroll-mt-24" aria-labelledby="ex-h">
        <h2 id="ex-h" className="h-section mb-4">{t.examplesTitle}</h2>
        <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
          {WORKED_EXAMPLES.map((ex) => {
            const r = computeDs(ex.metrics);
            const title = lang === "en" ? ex.titleEn : ex.title;
            return (
              <article key={ex.title} className="panel flex h-full min-w-0 flex-col">
                <h3 className="panel-title">
                  <span className="min-w-0 leading-snug">{title}</span>
                  <DsBadge score={r.ds} lang={lang} />
                </h3>
                <p className="measure px-5 pt-3 text-sm leading-6 text-muted">{lang === "en" ? ex.noteEn : ex.note}</p>
                <div className="overflow-x-auto">
                  <table className="mt-2 w-full min-w-[26rem] border-collapse text-left text-sm">
                    <caption className="sr-only">{fmt(t.exampleAria, { title })}</caption>
                    <tbody>
                      {METRIC_KEYS.filter((k) => ex.metrics[k]).map((k) => {
                        const l = lvl(k, ex.metrics[k]!);
                        return (
                          <tr key={k} className="border-t border-line/70">
                            <th scope="row" className="w-16 px-5 py-2 text-left font-mono text-xs font-bold text-neon">{k}:{l.code}</th>
                            <td className="px-2 py-2 text-fg/90">{l.label}</td>
                            <td className="w-14 px-5 py-2 text-right font-mono tabular-nums text-fg">+{l.points}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <p className="border-t border-line px-5 py-3 font-mono text-xs text-muted">
                  <span className="break-all text-fg">{formatVector(ex.metrics)}</span>
                  <br />S = {r.points} → DS = {r.ds}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      <section id="override" className="panel scroll-mt-24" aria-labelledby="ov2-h">
        <h2 id="ov2-h" className="panel-title">{t.overrideTitle}</h2>
        <div className="measure px-5 py-5">
          <ul>{t.override.map((x) => (<li key={x}>{x}</li>))}</ul>
          <div className="mt-4 flex flex-wrap gap-3">
            <ExternalLink href={SUBMIT_URL} className="btn-primary">{t.submitCta}</ExternalLink>
            <Link href={lp(lang, "/submit")} className="btn-ghost">{t.guide}</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
