import { getDict, type Locale } from "@/lib/i18n";
import { verdictLabel } from "@/lib/localize";
import type { Verdict } from "@/lib/types";

export function VerdictChip({
  verdict,
  lang,
  onDark = false,
}: {
  verdict: Verdict | string;
  lang: Locale;
  onDark?: boolean;
}) {
  const label = verdictLabel(verdict, lang);
  const hint = getDict(lang).common.verdictHint;
  return (
    <span
      className={onDark ? "chip-on-dark" : "verdict-chip"}
      data-verdict={verdict}
      title={hint}
    >
      <span className="verdict-dot" aria-hidden="true" />
      {label}
    </span>
  );
}
