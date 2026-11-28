import type { Locale } from "./i18n";
import { getDict } from "./i18n";
import { dsMeta } from "./ds";
import type { Level, Metric, MetricKey } from "./scoring";
import { METRICS } from "./scoring";
import { TYPE_EN, VERDICT_EN, VERDICT_ZH, type Verdict, type VulnType, type Vulnerability } from "./types";

export function typeLabel(type: string, lang: Locale): string {
  return lang === "en" ? TYPE_EN[type as VulnType] ?? type : type;
}

/** 英文界面下优先使用条目自带的英文译文，否则显示原文。 */
export function localizeVuln(v: Vulnerability, lang: Locale): Vulnerability {
  if (lang !== "en" || !v.en) return v;
  const e = v.en;
  return {
    ...v,
    title: e.title ?? v.title,
    product: e.product ?? v.product,
    summary: e.summary ?? v.summary,
    description: e.description ?? e.summary ?? v.description,
    whyHarmless: e.whyHarmless ?? v.whyHarmless,
    oneLiner: e.oneLiner ?? v.oneLiner,
    reproduction: e.reproduction ?? v.reproduction,
    vendorReply: e.vendorReply ?? v.vendorReply,
    affectedVersion: e.affectedVersion ?? v.affectedVersion,
  };
}

export function tierLabel(score: number, lang: Locale): string {
  const t = getDict(lang).ds.tiers;
  return t[dsMeta(score).tier];
}

export interface LocLevel { code: string; label: string; points: number; why: string }
export interface LocMetric { key: MetricKey; name: string; en: string; question: string; levels: LocLevel[] }

export function locLevel(l: Level, lang: Locale): LocLevel {
  return { code: l.code, points: l.points, label: lang === "en" ? l.labelEn : l.label, why: lang === "en" ? l.whyEn : l.why };
}

export function locMetric(m: Metric, lang: Locale): LocMetric {
  return {
    key: m.key,
    name: lang === "en" ? m.nameEn : m.name,
    en: m.en,
    question: lang === "en" ? m.questionEn : m.question,
    levels: m.levels.map((l) => locLevel(l, lang)),
  };
}

export function locMetrics(lang: Locale): LocMetric[] {
  return METRICS.map((m) => locMetric(m, lang));
}

export function verdictLabel(verdict: Verdict | string, lang: Locale): string {
  const v = verdict as Verdict;
  return lang === "en" ? (VERDICT_EN[v] ?? verdict) : (VERDICT_ZH[v] ?? verdict);
}
