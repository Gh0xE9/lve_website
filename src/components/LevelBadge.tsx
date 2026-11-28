import { dsMeta } from "@/lib/ds";
import { fmt, getDict, type Locale } from "@/lib/i18n";

/** 实心等级徽章，类似漏洞库标题前的“高危”标签；颜色由 DS 区间决定。 */
export function LevelBadge({ score, lang }: { score: number; lang: Locale }) {
  const m = dsMeta(score);
  const d = getDict(lang).ds;
  return (
    <span className={`level-solid ${m.solid}`} data-tier={m.tier} title={fmt(d.title, { score, en: m.en })}>
      {d.tiers[m.tier]}
    </span>
  );
}
