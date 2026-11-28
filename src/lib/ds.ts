export type DsTier = "mild" | "moderate" | "severe" | "absurd";

export interface DsMeta {
  tier: DsTier;
  en: string;
  /** Tailwind class bundle (full literal strings so Tailwind can see them) */
  badge: string;
  text: string;
  bar: string;
  dot: string;
  /** 实心等级徽章（详情页标题用） */
  solid: string;
}

export function dsMeta(score: number): DsMeta {
  if (score >= 9)
    return { tier: "absurd", en: "ABSURD", badge: "bg-ds-red/12 text-ds-red border-ds-red/40", text: "text-ds-red", bar: "bg-ds-red", dot: "bg-ds-red", solid: "bg-ds-red" };
  if (score >= 7)
    return { tier: "severe", en: "SEVERE", badge: "bg-ds-orange/12 text-ds-orange border-ds-orange/40", text: "text-ds-orange", bar: "bg-ds-orange", dot: "bg-ds-orange", solid: "bg-ds-orange" };
  if (score >= 4)
    return { tier: "moderate", en: "MODERATE", badge: "bg-ds-yellow/12 text-ds-yellow border-ds-yellow/40", text: "text-ds-yellow", bar: "bg-ds-yellow", dot: "bg-ds-yellow", solid: "bg-ds-yellow" };
  return { tier: "mild", en: "MILD", badge: "bg-ds-gray/12 text-ds-gray border-ds-gray/40", text: "text-ds-gray", bar: "bg-ds-gray", dot: "bg-ds-gray", solid: "bg-ds-gray" };
}
