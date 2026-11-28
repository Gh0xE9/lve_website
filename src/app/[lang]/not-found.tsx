"use client";

import { usePathname } from "next/navigation";
import { useLocale } from "@/components/LocaleProvider";
import { NotFoundView } from "@/components/NotFoundView";
import type { Locale } from "@/lib/i18n";

/** 语言取自路径或 layout 注入的 LocaleProvider。不读取 cookies()/headers()，以免 [lang] 整棵树变成动态渲染。 */
export default function NotFound() {
  const fromCtx = useLocale();
  const path = usePathname() || "";
  const lang: Locale = path.startsWith("/en") ? "en" : path.startsWith("/zh") ? "zh" : fromCtx;
  return <NotFoundView lang={lang} />;
}
