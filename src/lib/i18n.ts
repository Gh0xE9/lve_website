import { notFound } from "next/navigation";
import { zh } from "./dict/zh";
import { en } from "./dict/en";
import type { Dict } from "./dict/zh";

export const LOCALES = ["zh", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "zh";
export const LANG_COOKIE = "lve-lang";

export function isLocale(x: string): x is Locale {
  return (LOCALES as readonly string[]).includes(x);
}

export function getDict(lang: Locale): Dict {
  return lang === "en" ? en : zh;
}

export const HTML_LANG: Record<Locale, string> = { zh: "zh-CN", en: "en" };
export const OG_LOCALE: Record<Locale, string> = { zh: "zh_CN", en: "en_US" };

/** `/vulns` + zh → `/zh/vulns`；`/` → `/zh` */
export function lp(lang: Locale, path = "/"): string {
  const p = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  return `/${lang}${p}`;
}

/** 去掉路径里的语言前缀：`/en/vulns/x` → `/vulns/x` */
export function stripLang(pathname: string): string {
  const m = pathname.match(/^\/(zh|en)(\/.*)?$/);
  if (!m) return pathname || "/";
  return m[2] || "/";
}

/** 页面的 canonical 与 hreflang */
export function alternates(lang: Locale, path: string) {
  return {
    canonical: lp(lang, path),
    languages: { "zh-CN": lp("zh", path), en: lp("en", path), "x-default": lp("zh", path) },
  };
}

/** 简单的 {n} 占位符替换 */
export function fmt(s: string, vars: Record<string, string | number>): string {
  return s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}

/** 页面里统一解析路由参数里的语言；非法语言直接 404。 */
export async function langOf(params: Promise<{ lang: string }>): Promise<Locale> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return lang;
}
