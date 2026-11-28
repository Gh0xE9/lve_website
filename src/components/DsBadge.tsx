import { dsMeta } from "@/lib/ds";
import { fmt, getDict, type Locale } from "@/lib/i18n";

export function DsBadge({
  score,
  lang,
  showLabel = true,
  onDark = false,
  responsiveLabel = false,
}: {
  score: number;
  lang: Locale;
  showLabel?: boolean;
  onDark?: boolean;
  responsiveLabel?: boolean;
}) {
  const m = dsMeta(score);
  const d = getDict(lang).ds;
  const label = d.tiers[m.tier];
  return (
    <span
      className={
        onDark
          ? "chip-on-dark"
          : `inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-bold ${m.badge}`
      }
      title={fmt(d.title, { score, en: m.en })}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${m.dot}`} aria-hidden="true" />
      <span className="font-mono tabular-nums">DS {score}</span>
      {showLabel && <span className={`text-[11px] font-semibold opacity-90 ${responsiveLabel ? "hidden xl:inline" : ""}`}>{label}</span>}
      <span className="sr-only">{fmt(d.a11y, { score, label })}</span>
    </span>
  );
}

export function DsMeter({ score, lang }: { score: number; lang: Locale }) {
  const m = dsMeta(score);
  return (
    <div className="flex gap-1" role="img" aria-label={fmt(getDict(lang).ds.meterLabel, { score })}>
      {Array.from({ length: 10 }, (_, i) => (
        <span key={i} className={`h-2 w-3 rounded-full sm:w-4 ${i < score ? m.bar : "bg-line-2"}`} />
      ))}
    </div>
  );
}
