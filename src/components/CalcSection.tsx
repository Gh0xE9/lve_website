import { getDict, type Locale } from "@/lib/i18n";
import { locMetrics } from "@/lib/localize";
import { METRICS, optionText } from "@/lib/scoring";
import { SUBMIT_URL } from "@/lib/site";
import { DsCalculator } from "./DsCalculator";

export function CalcSection({ lang }: { lang: Locale }) {
  const d = getDict(lang);
  const optionTexts: Record<string, string> = {};
  for (const m of METRICS) for (const l of m.levels) optionTexts[`${m.key}:${l.code}`] = optionText(l);
  return (
    <DsCalculator
      metrics={locMetrics(lang)}
      t={d.calc}
      tierNames={d.ds.tiers}
      optionTexts={optionTexts}
      submitUrl={SUBMIT_URL}
      submitLabel={d.cta.button}
    />
  );
}
