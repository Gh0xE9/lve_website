"use client";

import { useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import { applyTheme, readStoredTheme } from "@/lib/theme";

/**
 * 语言切换会替换整个 <html>（[lang] 布局），head 里的主题脚本不会再跑，
 * data-theme 会被清空，看起来就像掉回了浅色。每次客户端导航都重放一次已保存的主题。
 */
export function ThemeSync() {
  const pathname = usePathname();
  useLayoutEffect(() => {
    applyTheme(readStoredTheme());
  }, [pathname]);
  return null;
}
