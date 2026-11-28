"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { getDict, lp } from "@/lib/i18n";

/** notFound() 在 [lang] 布局内渲染；语言取自当前路径。 */
export default function NotFound() {
  const lang = (usePathname() || "").startsWith("/en") ? "en" : "zh";
  const d = getDict(lang);
  return (
    <section className="mx-auto max-w-xl py-16 text-center">
      <p className="text-6xl font-extrabold tracking-tight text-ds-orange">404</p>
      <h1 className="mt-4 text-2xl font-bold text-fg">{d.notFound.title}</h1>
      <p className="mt-2 text-sm leading-6 text-muted">{d.notFound.body}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href={lp(lang)} className="btn-primary">{d.notFound.home}</Link>
        <Link href={lp(lang, "/vulns")} className="btn-ghost">{d.notFound.browse}</Link>
      </div>
    </section>
  );
}
