import type { Metadata } from "next";
import Link from "next/link";
import { CalcSection } from "@/components/CalcSection";
import { ExternalLink } from "@/components/ExternalLink";
import { HowItWorks } from "@/components/HowItWorks";
import { Inline } from "@/components/Inline";
import { SubmitCta } from "@/components/SubmitCta";
import { alternates, getDict, langOf, lp } from "@/lib/i18n";
import { locMetrics, typeLabel } from "@/lib/localize";
import { DS_VERSION } from "@/lib/scoring";
import { SUBMIT_URL } from "@/lib/site";
import { VULN_TYPES } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langOf(params);
  const t = getDict(lang).submit;
  return { title: t.metaTitle, description: t.metaDesc, alternates: alternates(lang, "/submit") };
}

export default async function SubmitPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params);
  const d = getDict(lang);
  const t = d.submit;
  const types = VULN_TYPES.map((x) => typeLabel(x, lang)).join(" / ");
  const metrics = locMetrics(lang);

  return (
    <div className="prose-lve space-y-10">
      <header className="hero px-6 py-8 sm:px-10 sm:py-10">
        <div className="hero-content">
        <p className="eyebrow">{t.eyebrow}</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{t.title}</h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-white/80 sm:text-base">{t.intro}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <ExternalLink href={SUBMIT_URL} className="btn-on-hero">{t.open} ↗</ExternalLink>
          <Link href={lp(lang, "/scoring")} className="btn-hero">{t.toScoring} (DS v{DS_VERSION})</Link>
          <Link href={lp(lang, "/about") + "#criteria"} className="btn-hero">{t.criteria}</Link>
        </div>
        </div>
      </header>

      <HowItWorks lang={lang} />

      <section aria-labelledby="rec-h">
        <h2 id="rec-h" className="h-section">{t.recognitionTitle}</h2>
        <ul className="mt-4 grid list-none items-stretch gap-4 pl-0! md:grid-cols-3">
          {t.recognition.map((r) => (
            <li key={r.title} className="panel card-link mt-0! flex h-full flex-col p-5">
              <p className="text-base font-semibold text-fg">{r.title}</p>
              <p className="mt-1 mb-0! text-sm leading-6 text-muted">{r.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="calculator" className="scroll-mt-24" aria-labelledby="calc-title">
        <h2 id="calc-title" className="h-section">{t.calcTitle}</h2>
        <p className="measure mt-2 mb-5 text-sm text-muted sm:text-base">{t.calcIntro}</p>
        <CalcSection lang={lang} />
      </section>

      <section className="panel" aria-labelledby="fields">
        <h2 id="fields" className="panel-title"><span>{t.fieldsTitle}</span>{t.fieldsEn ? <small>{t.fieldsEn}</small> : null}</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-panel-2/40">
                <th scope="col" className="th">{t.colField}</th>
                <th scope="col" className="th w-20">{t.colReq}</th>
                <th scope="col" className="th">{t.colDesc}</th>
              </tr>
            </thead>
            <tbody>
              {t.fields.map(([k, req, desc]) => (
                <tr key={k} className="row-hover border-b border-line/70 align-top last:border-b-0">
                  <th scope="row" className="px-4 py-3 text-left text-[13px] font-semibold text-neon">{k}</th>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-muted">{req ? t.required : t.optional}</td>
                  <td className="px-4 py-3 text-fg/90"><Inline text={desc.replace("{types}", types)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel" aria-labelledby="selfscore">
        <h2 id="selfscore" className="panel-title">{t.selfTitle}</h2>
        <div className="px-5 py-4">
          <p className="measure">{t.selfIntro}</p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-panel-2/40">
                  <th scope="col" className="th w-16">{t.colMetric}</th>
                  <th scope="col" className="th">{t.colQuestion}</th>
                  <th scope="col" className="th">{t.colLevels}</th>
                </tr>
              </thead>
              <tbody>
                {metrics.map((m) => (
                  <tr key={m.key} className="row-hover border-b border-line/70 align-top last:border-b-0">
                    <th scope="row" className="px-4 py-3 text-left font-mono text-xs font-bold text-neon">{m.key}</th>
                    <td className="px-4 py-3 text-fg/90">{m.question}</td>
                    <td className="px-4 py-3 font-mono text-xs leading-6 text-muted">{m.levels.map((l) => `${l.code}=${l.points}`).join("  ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="measure mt-3 text-sm text-muted">{t.selfNote}</p>
        </div>
      </section>

      <section className="grid items-stretch gap-6 md:grid-cols-2" aria-label={t.rulesTitle}>
        <div className="panel flex h-full flex-col">
          <h2 className="panel-title">{t.rulesTitle}</h2>
          <ol className="measure mb-0! flex-1 px-5 py-5 pl-10">{t.rules.map((r) => (<li key={r}>{r}</li>))}</ol>
        </div>
        <div className="flex h-full flex-col gap-6">
          <div className="panel flex flex-1 flex-col">
            <h2 className="panel-title text-neon!">✔ {t.evidenceOkTitle}</h2>
            <ul className="measure mb-0! px-5 py-5 pl-10">{t.evidenceOk.map((r) => (<li key={r}>{r}</li>))}</ul>
          </div>
          <div className="panel flex flex-1 flex-col">
            <h2 className="panel-title text-ds-red!">✘ {t.evidenceNoTitle}</h2>
            <ul className="measure mb-0! px-5 py-5 pl-10">{t.evidenceNo.map((r) => (<li key={r}>{r}</li>))}</ul>
          </div>
        </div>
      </section>

      <section className="panel" aria-labelledby="reject">
        <h2 id="reject" className="panel-title">{t.rejectTitle}</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[30rem] border-collapse text-left text-sm">
            <tbody>
              {t.reject.map(([k, desc]) => (
                <tr key={k} className="row-hover border-b border-line/70 align-top last:border-b-0">
                  <th scope="row" className="w-44 px-4 py-3 text-left text-[13px] font-semibold text-ds-red">{k}</th>
                  <td className="px-4 py-3 text-fg/90">{desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="measure mb-0! border-t border-line px-5 py-3 text-sm text-muted">{t.rejectNote}</p>
      </section>

      <p className="measure rounded-xl border border-amber/40 bg-amber/10 px-4 py-3 text-sm text-amber">
        {t.publicNote} <Link href={lp(lang, "/about") + "#disclaimer"} className="text-amber!">{d.about.disclaimer}</Link>.
      </p>

      <SubmitCta lang={lang} />
    </div>
  );
}
