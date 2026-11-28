import Link from "next/link";
import { dsMeta } from "@/lib/ds";
import { DS_VERSION, MAX_POINTS, METRICS, findLevel, pointsToDs, totalPoints, type DsMetrics } from "@/lib/scoring";
import type { Vulnerability } from "@/lib/types";

/** 详情页“为什么弱智”：逐项展示六个指标的选择、弱智分与通俗解释。 */
export function DsBreakdown({ v }: { v: Vulnerability }) {
  const m = dsMeta(v.dumbnessScore);
  const metrics = v.metrics as DsMetrics | null;

  return (
    <section className="panel" aria-labelledby="d-why">
      <h2 id="d-why" className="panel-title">
        <span>弱智拆解 · Why this is lame</span>
        <Link href="/scoring" className="normal-case tracking-normal text-neon no-underline hover:underline">评分标准 →</Link>
      </h2>

      {metrics ? (
        <>
          <ul>
            {METRICS.map((metric) => {
              const level = findLevel(metric.key, metrics[metric.key]);
              if (!level) return null;
              const max = Math.max(...metric.levels.map((l) => l.points));
              return (
                <li key={metric.key} className="grid gap-x-4 gap-y-1 border-b border-line/70 px-4 py-3 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)_4.5rem] sm:items-start">
                  <div>
                    <p className="font-mono text-xs text-muted">
                      <span className="mr-2 inline-block min-w-8 border border-line-2 bg-panel-2 px-1.5 py-0.5 text-center font-bold text-neon">{metric.key}</span>
                      {metric.en}
                    </p>
                    <p className="mt-1 text-sm font-medium text-fg">{metric.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-fg">
                      <span className="mr-2 font-mono font-bold text-neon">{level.code}</span>
                      {level.label}
                    </p>
                    <p className="mt-1 text-sm leading-6 text-muted">{level.why}</p>
                  </div>
                  <p className="font-mono text-sm sm:text-right">
                    <span className={level.points === 0 ? "text-muted" : "font-bold text-fg"}>+{level.points}</span>
                    <span className="text-muted"> / {max}</span>
                  </p>
                </li>
              );
            })}
          </ul>
          <div className="px-4 py-3 font-mono text-sm">
            <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-muted">合计 S =</span>
              <span className="font-bold text-fg">{v.dsPoints ?? totalPoints(metrics)}</span>
              <span className="text-muted">/ {MAX_POINTS} →</span>
              <span className={`text-lg font-black ${m.text}`}>DS {pointsToDs(v.dsPoints ?? totalPoints(metrics))}</span>
              <span className="text-xs text-muted">= min(10, 1 + ⌊S / 2⌋)</span>
            </p>
            {v.dsOverridden && (
              <p role="note" className="mt-3 border border-amber/50 bg-amber/10 px-3 py-2 font-sans text-sm text-amber">
                维护者复核后将最终 DS 人工调整为 <strong>{v.dumbnessScore}</strong>（公式结果为 {pointsToDs(v.dsPoints ?? totalPoints(metrics))}）。
              </p>
            )}
          </div>
        </>
      ) : (
        <p className="px-4 py-4 text-sm leading-6 text-muted">
          该条目使用旧版表单提交，只有提交者自评的 DS {v.dumbnessScore}，没有逐项评分。新条目均按 DS v{DS_VERSION} 的六项指标计算。
        </p>
      )}
    </section>
  );
}
