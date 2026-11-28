import { dsMeta } from "@/lib/ds";
import { fmt, getDict, type Locale } from "@/lib/i18n";

/** 标题前的等级徽章，与表格 DS 筹码共用同一套色阶令牌。 */
export function LevelBadge({ score, lang }: { score: number; lang: Locale }) {
  const m = dsMeta(score);
  const d = getDict(lang).ds;
  return (
    <span className="ds-level" data-tier={m.tier} title={fmt(d.title, { score, en: m.en })}>
      {d.tiers[m.tier]}
    </span>
  );
}
