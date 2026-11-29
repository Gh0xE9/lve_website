"use client";

import { useMemo, useState } from "react";
import { DS_VERSION, MAX_POINTS, computeDs, formatVector, type DsMetrics, type MetricKey } from "@/lib/scoring";
import { dsMeta } from "@/lib/ds";
import { METRIC_KEYS } from "@/lib/scoring";
import type { LocMetric } from "@/lib/localize";
import type { Dict } from "@/lib/dict/zh";

interface Props {
  metrics: LocMetric[];
  t: Dict["calc"];
  tierNames: Dict["ds"]["tiers"];
  /** `${key}:${code}` → Issue 表单下拉的完整选项文本（用于预填） */
  optionTexts: Record<string, string>;
  submitUrl: string;
  submitLabel: string;
}

const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));

export function DsCalculator({ metrics, t, tierNames, optionTexts, submitUrl, submitLabel }: Props) {
  const initial = useMemo(() => Object.fromEntries(metrics.map((m) => [m.key, m.levels[0].code])) as DsMetrics, [metrics]);
  const [sel, setSel] = useState<DsMetrics>(initial);
  const [status, setStatus] = useState("");

  const { points, ds } = computeDs(sel);
  const meta = dsMeta(ds);
  const vector = formatVector(sel);

  const lines = metrics.map((m) => {
    const l = m.levels.find((x) => x.code === sel[m.key])!;
    return `${m.key}: ${l.code} - ${l.label} (+${l.points})`;
  });
  const text = [
    fill(t.textHeader, { v: DS_VERSION }),
    ...lines,
    fill(t.textDs, { ds, s: points, max: MAX_POINTS }),
    fill(t.textVector, { vector }),
    t.textWhy,
  ].join("\n");

  const href = (() => {
    const u = new URL(submitUrl);
    for (const k of METRIC_KEYS) {
      const o = optionTexts[`${k}:${sel[k as MetricKey]}`];
      if (o) u.searchParams.set(k.toLowerCase(), o);
    }
    return u.toString();
  })();

  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setStatus(t.copied);
    } catch {
      setStatus(t.copyFail);
    }
    window.setTimeout(() => setStatus(""), 2200);
  }

  return (
    <div className="grid items-stretch gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,26rem)]" role="group" aria-label={t.aria}>
      <div className="grid gap-4 xl:grid-cols-2">
        {metrics.map((m) => {
          const chosen = m.levels.find((l) => l.code === sel[m.key])!;
          return (
            <fieldset key={m.key} className="panel p-4 sm:p-5">
              <legend className="sr-only">{m.key} · {m.name}</legend>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="rounded-md bg-neon/12 px-1.5 py-0.5 font-mono text-[11px] font-bold text-neon">{m.key}</span>
                <span className="text-sm font-semibold text-fg">{m.name}</span>
              </div>
              <p className="mt-1 text-sm text-muted">{m.question}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {m.levels.map((l) => (
                  <label
                    key={l.code}
                    className="group relative cursor-pointer rounded-[10px] border border-line-2 bg-panel-2/40 px-3 py-2 text-sm text-fg/90 transition has-checked:border-neon has-checked:bg-neon/10 has-checked:text-fg has-focus-visible:ring-2 has-focus-visible:ring-neon/50 hover:border-neon/60"
                  >
                    <input
                      type="radio"
                      name={`calc-${m.key}`}
                      value={l.code}
                      checked={sel[m.key] === l.code}
                      onChange={() => setSel((s) => ({ ...s, [m.key]: l.code }))}
                      className="sr-only"
                    />
                    <span className="mr-1.5 font-mono font-bold text-neon">{l.code}</span>
                    {l.label}
                    <span className="ml-2 font-mono text-xs text-muted">+{l.points}</span>
                  </label>
                ))}
              </div>
              <p className="mt-3 text-sm leading-6 text-muted" aria-live="polite">{chosen.why}</p>
            </fieldset>
          );
        })}
      </div>

      <aside className="panel flex h-full flex-col lg:sticky lg:top-24" aria-labelledby="calc-h">
        <h3 id="calc-h" className="panel-title">
          <span>{t.heading}</span>
          <button type="button" onClick={() => setSel(initial)} className="text-xs font-medium text-neon hover:underline">{t.reset}</button>
        </h3>
        <div className="space-y-4 p-5">
          <div className="flex items-end gap-4">
            <div>
              <p className="label-mono">{t.resultDs}</p>
              <p className="ds-fg mt-1 text-6xl font-extrabold leading-none tracking-tight" data-tier={meta.tier} aria-live="polite" data-testid="calc-ds">{ds}</p>
            </div>
            <div className="pb-1">
              <p className="ds-fg text-sm font-semibold" data-tier={meta.tier}>{tierNames[meta.tier]}</p>
              <p className="font-mono text-xs text-muted" data-testid="calc-points">{fill(t.points, { s: points, max: MAX_POINTS })}</p>
            </div>
          </div>
          <div className="flex gap-1" aria-hidden="true">
            {Array.from({ length: 10 }, (_, i) => (
              <span key={i} className={`h-2 flex-1 rounded-full ${i < ds ? "ds-bar" : "bg-line-2"}`} data-tier={meta.tier} />
            ))}
          </div>

          <div>
            <p className="label-mono mb-1.5">{t.vector}</p>
            <code className="block break-all rounded-lg border border-line bg-panel-2 px-3 py-2 font-mono text-xs text-fg" data-testid="calc-vector">{vector}</code>
          </div>

          <div>
            <p className="label-mono mb-1.5">{t.textLabel}</p>
            <pre className="max-h-48 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-line bg-panel-2 px-3 py-2 font-mono text-[11px] leading-5 text-fg/90" data-testid="calc-text">{text}</pre>
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-ghost px-3! py-2! text-xs!" onClick={() => copy(vector)}>{t.copyVector}</button>
            <button type="button" className="btn-ghost px-3! py-2! text-xs!" onClick={() => copy(text)}>{t.copyText}</button>
          </div>
          <p role="status" aria-live="polite" className="h-4 text-xs font-medium text-neon">{status}</p>

          <a href={href} target="_blank" rel="noopener noreferrer" className="btn-primary w-full">{submitLabel}</a>
          <p className="text-xs leading-5 text-muted">{t.openNote}</p>
          <p className="text-xs leading-5 text-muted">{t.local}</p>
        </div>
      </aside>
    </div>
  );
}
