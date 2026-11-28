"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { LANG_COOKIE, LOCALES, lp, stripLang, type Locale } from "@/lib/i18n";

export function LangSwitch({ lang, label, names }: { lang: Locale; label: string; names: Record<Locale, string> }) {
  const pathname = usePathname() || "/";
  const rest = stripLang(pathname);
  const search = useSearchParams();
  const qs = search.toString();
  const suffix = qs ? `?${qs}` : "";
  return (
    <div role="group" aria-label={label} className="inline-flex h-9 shrink-0 items-center rounded-[10px] border border-line-2 bg-panel p-0.5 text-xs font-semibold">
      {LOCALES.map((l) => {
        const active = l === lang;
        return (
          <Link
            key={l}
            href={`${lp(l, rest)}${suffix}`}
            hrefLang={l === "zh" ? "zh-CN" : "en"}
            lang={l === "zh" ? "zh-CN" : "en"}
            aria-current={active ? "true" : undefined}
            onClick={() => {
              document.cookie = `${LANG_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
            }}
            className={`flex h-full min-w-9 items-center justify-center whitespace-nowrap rounded-lg px-2 no-underline transition-colors ${
              active ? "bg-neon text-on-neon" : "text-muted hover:text-neon"
            }`}
          >
            {names[l]}
          </Link>
        );
      })}
    </div>
  );
}
