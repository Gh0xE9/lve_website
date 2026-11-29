"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import { lp, stripLang, type Locale } from "@/lib/i18n";
import type { Dict } from "@/lib/dict/zh";
import { SUBMIT_URL } from "@/lib/site";
import { ExternalLink } from "./ExternalLink";
import { LogoMark } from "./LogoMark";
import { LangSwitch } from "./LangSwitch";
import { ThemeToggle } from "./ThemeToggle";

const ITEMS = [
  ["/", "home"],
  ["/vulns", "vulns"],
  ["/hall-of-fame", "hof"],
  ["/scoring", "scoring"],
  ["/submit", "submit"],
  ["/about", "about"],
] as const;

function SearchBox({ lang, d, id }: { lang: Locale; d: Dict["header"]; id: string }) {
  return (
    <form action={lp(lang, "/vulns")} method="get" role="search" className="relative min-w-0 flex-1">
      <label htmlFor={id} className="sr-only">{d.searchLabel}</label>
      <svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
      <input id={id} name="q" type="search" placeholder={d.searchPlaceholder} className="field h-9 w-full pl-9 pr-3" />
    </form>
  );
}

export type HeaderDict = Pick<Dict, "header" | "nav" | "a11y"> & { subtitle: string };

export function SiteHeader({ lang, d }: { lang: Locale; d: HeaderDict }) {
  const pathname = stripLang(usePathname() || "/");
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"));

  const navLinks = (cls: string, onNav?: () => void) =>
    ITEMS.map(([href, key]) => (
      <Link
        key={href}
        href={lp(lang, href)}
        aria-current={isActive(href) ? "page" : undefined}
        onClick={onNav}
        className={`${cls} ${isActive(href) ? "bg-neon/12 text-neon" : "text-fg/75 hover:bg-panel-2 hover:text-fg"}`}
      >
        {d.nav[key]}
      </Link>
    ));

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="shell flex h-16 flex-nowrap items-center gap-3 xl:gap-5">
        <Link href={lp(lang)} className="flex shrink-0 items-center gap-2.5 no-underline" aria-label={d.header.homeAria}>
          <LogoMark className="h-8 w-8 text-neon" title="LVE" />
          <span className="min-w-0">
            <span className="block text-xl font-extrabold leading-none tracking-tight text-fg">LVE</span>
            <span className="mt-0.5 hidden text-[11px] leading-none text-muted xl:block">{d.subtitle}</span>
          </span>
        </Link>

        <nav aria-label={d.a11y.mainNav} className="hidden min-w-0 items-center gap-0.5 xl:flex">
          {navLinks("whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium no-underline transition-colors")}
        </nav>

        <div className="ml-auto hidden min-w-0 max-w-72 flex-1 xl:block">
          <SearchBox lang={lang} d={d.header} id="site-search" />
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-2 xl:ml-0">
          <Suspense fallback={<div className="h-9 w-[4.75rem] shrink-0 rounded-[10px] border border-line-2 bg-panel" aria-hidden="true" />}>
            <LangSwitch lang={lang} label={d.header.language} names={d.header.langNames} />
          </Suspense>
          <ThemeToggle label={d.header.theme} />
          <ExternalLink href={SUBMIT_URL} className="btn-primary shrink-0 whitespace-nowrap px-3! py-2! text-[13px]! sm:px-4!">
            <span aria-hidden="true">+</span>
            <span className="xl:hidden">{d.header.submitShort}</span>
            <span className="hidden xl:inline">{d.header.submitCta}</span>
          </ExternalLink>
          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-line-2 bg-panel text-fg hover:border-neon hover:text-neon xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? d.a11y.closeMenu : d.a11y.openMenu}
            onClick={() => setOpen((o) => !o)}
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      <div id="mobile-menu" hidden={!open} className="border-t border-line bg-bg xl:hidden">
        <div className="shell space-y-3 py-4">
          <SearchBox lang={lang} d={d.header} id="site-search-m" />
          <nav aria-label={d.a11y.mainNav} className="grid grid-cols-2 gap-1">
            {navLinks("rounded-lg px-3 py-2.5 text-sm font-medium no-underline", () => setOpen(false))}
          </nav>
        </div>
      </div>
    </header>
  );
}
