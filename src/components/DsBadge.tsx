import { dsMeta } from "@/lib/ds";

export function DsBadge({ score, showLabel = true }: { score: number; showLabel?: boolean }) {
  const m = dsMeta(score);
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap border px-2 py-0.5 font-mono text-xs font-bold ${m.badge}`}
      title={`DS ${score}/10 · ${m.en}`}
    >
      <span className="tabular-nums">{score.toFixed(0).padStart(2, "0")}</span>
      {showLabel && <span className="text-[10px] font-semibold tracking-wider opacity-90">{m.en}</span>}
      <span className="sr-only">
        弱智指数 {score}（{m.label}）
      </span>
    </span>
  );
}

export function DsMeter({ score }: { score: number }) {
  const m = dsMeta(score);
  return (
    <div className="flex gap-0.5" aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => (
        <span key={i} className={`h-2 w-3 sm:w-4 ${i < score ? m.bar : "bg-line-2"}`} />
      ))}
    </div>
  );
}
