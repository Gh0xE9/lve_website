export type DsTier = "mild" | "moderate" | "severe" | "absurd";

export interface DsMeta {
  tier: DsTier;
  en: string;
}

/** 1–3 轻度，4–6 中度，7–8 重度，9–10 离谱。颜色由 CSS [data-tier] 令牌统一控制。 */
export function dsMeta(score: number): DsMeta {
  if (score >= 9) return { tier: "absurd", en: "ABSURD" };
  if (score >= 7) return { tier: "severe", en: "SEVERE" };
  if (score >= 4) return { tier: "moderate", en: "MODERATE" };
  return { tier: "mild", en: "MILD" };
}

/** 筛选键或旧文案色名 → 等级。 */
export function tierOf(key: string): DsTier | null {
  switch (key) {
    case "1-3":
    case "gray":
    case "mild":
      return "mild";
    case "4-6":
    case "yellow":
    case "moderate":
      return "moderate";
    case "7-8":
    case "orange":
    case "severe":
      return "severe";
    case "9-10":
    case "red":
    case "absurd":
      return "absurd";
    default:
      return null;
  }
}
