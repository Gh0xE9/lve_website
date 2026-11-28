export type DsTier = "mild" | "moderate" | "severe" | "absurd";

export interface DsMeta {
  tier: DsTier;
  label: string;
  en: string;
  /** Tailwind class bundle (full literal strings so Tailwind can see them) */
  badge: string;
  text: string;
  bar: string;
  dot: string;
}

export function dsMeta(score: number): DsMeta {
  if (score >= 9)
    return {
      tier: "absurd",
      label: "离谱",
      en: "ABSURD",
      badge: "bg-ds-red/15 text-ds-red border-ds-red/60",
      text: "text-ds-red",
      bar: "bg-ds-red",
      dot: "bg-ds-red",
    };
  if (score >= 7)
    return {
      tier: "severe",
      label: "重度",
      en: "SEVERE",
      badge: "bg-ds-orange/15 text-ds-orange border-ds-orange/60",
      text: "text-ds-orange",
      bar: "bg-ds-orange",
      dot: "bg-ds-orange",
    };
  if (score >= 4)
    return {
      tier: "moderate",
      label: "中度",
      en: "MODERATE",
      badge: "bg-ds-yellow/15 text-ds-yellow border-ds-yellow/60",
      text: "text-ds-yellow",
      bar: "bg-ds-yellow",
      dot: "bg-ds-yellow",
    };
  return {
    tier: "mild",
    label: "轻度",
    en: "MILD",
    badge: "bg-ds-gray/15 text-ds-gray border-ds-gray/60",
    text: "text-ds-gray",
    bar: "bg-ds-gray",
    dot: "bg-ds-gray",
  };
}
