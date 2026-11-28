import Link from "next/link";
import { dsMeta } from "@/lib/ds";
import { fmt, getDict, lp, type Locale } from "@/lib/i18n";
import { locMetrics } from "@/lib/localize";
import { DS_VERSION, MAX_POINTS, pointsToDs, totalPoints, type DsMetrics } from "@/lib/scoring";
import type { Vulnerability } from "@/lib/types";

/** 详情页“为什么弱智”：逐项展示六个指标的选择、弱智分与通俗解释。 */
export function DsBreakdown({ v, lang }: { v: Vulnerability; lang: Locale }) {
  const t = getDict(lang).breakdown;
  const m = dsMeta(v.dumbnessScore);
  const metrics = v.metrics as DsMetrics | null;
  const list = locMetrics(lang);
  const s = metrics ? v.dsPoints ?? totalPoints(metrics) : 0;

  return (
    <section className="panel" aria-labelledby="d-why">
      <h2 id="d-why" className="panel-title">
        <span>{t.title} <small className="ml-1">· {t.sub}</small></span>
        <Link href={lp(lang, "/scoring")} className="text-xs font-medium text-neon no-underline hover:underline">{t.link}</Link>
      </h2>

      {metrics ? (
        <>
          <ul>
            {list.map((metric) => {
              const level = metric.levels.find((l) => l.code === metrics[metric.key]);
              if (!level) return null;
              const max = Math.max(...metric.levels.map((l) => l.points));
              const pct = max ? (level.points / max) * 100 : 0;
              return (
                <li key={metric.key} className="grid gap-x-5 gap-y-2 border-b border-line/70 px-5 py-4 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)_5.5rem] sm:items-start">
                  <div>
                    <p className="flex items-center gap-2 text-sm font-medium text-fg">
                      <span
                        className="inline-block min-w-8 rounded-md bg-neon/12 px-1.5 py-0.5 text-center font-mono text-[11px] font-bold text-neon"
                        aria-label={metric.key}
                      >
                        {metric.key}
                      </span>
                      {metric.name}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-fg">
                      <span className="mr-2 font-mono font-bold text-neon" aria-label={level.code}>{level.code}</span>
                      {level.label}
                    </p>
                    <p className="mt-1 text-sm leading-6 text-muted">{level.why}</p>
                  </div>
                  <div className="sm:text-right">
                    <p className="font-mono text-sm">
                      <span className={level.points === 0 ? "text-muted" : "font-bold text-fg"}>+{level.points}</span>
                      <span className="text-muted"> / {max}</span>
                    </p>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-line sm:ml-auto sm:w-20" aria-hidden="true">
                      <div className={`h-full rounded-full ${m.bar}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="bg-panel-2/40 px-5 py-4 text-sm">
            <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-muted">{t.total}</span>
              <span className="font-mono font-bold text-fg">{s}</span>
              <span className="font-mono text-muted">/ {MAX_POINTS} →</span>
              <span className={`text-lg font-extrabold ${m.text}`}>DS {pointsToDs(s)}</span>
              <span className="font-mono text-xs text-muted">{t.formula}</span>
            </p>
            {v.dsOverridden && (
              <p role="note" className="mt-3 rounded-lg border border-amber/40 bg-amber/10 px-3 py-2 text-sm text-amber">
                {fmt(t.adjusted, { ds: v.dumbnessScore, calc: pointsToDs(s) })}
              </p>
            )}
          </div>
        </>
      ) : (
        <p className="px-5 py-4 text-sm leading-6 text-muted">{fmt(t.legacy, { ds: v.dumbnessScore, v: DS_VERSION })}</p>
      )}
    </section>
  );
}
