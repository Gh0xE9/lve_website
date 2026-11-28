import Link from "next/link";
import { SITE_NAME, SITE_SUBTITLE, SUBMIT_URL } from "@/lib/site";
import { ExternalLink } from "./ExternalLink";
import { NavLinks } from "./NavLinks";
import { ThemeToggle } from "./ThemeToggle";


export function Header() {
  return (
    <header className="border-b border-line bg-bg/95">
      <div className="border-b border-amber/30 bg-amber/10">
        <p className="shell py-1.5 text-center font-mono text-[11px] leading-snug text-amber sm:text-xs">
          ⚠ 娱乐性社区项目 · 非官方漏洞库，与 CVE / CNVD / NVD 无任何关联 · 所有收录内容均为公开信息 ·{" "}
          <Link href="/about#disclaimer" className="font-semibold text-amber underline">免责声明</Link>
        </p>
      </div>
      <div className="shell flex flex-wrap items-center gap-x-6 gap-y-3 py-3">
        <Link href="/" className="min-w-0 no-underline" aria-label="LVE 弱智洞收录中心 首页">
          <span className="block font-mono text-xl font-black tracking-wide text-fg leading-none sm:text-2xl">{SITE_NAME}</span>
          <span className="mt-1 block text-xs text-muted">{SITE_SUBTITLE}</span>
        </Link>

        <form action="/vulns" method="get" role="search" className="order-3 flex min-w-0 basis-full sm:order-none sm:flex-1 sm:basis-auto">
          <label htmlFor="site-search" className="sr-only">搜索漏洞库</label>
          <input
            id="site-search"
            name="q"
            type="search"
            placeholder="搜索编号 / 产品 / 关键词"
            className="min-w-0 flex-1 border border-line-2 bg-panel px-3 py-2 font-mono text-sm text-fg placeholder:text-muted/70 focus:border-neon focus:outline-none"
          />
          <button type="submit" className="border border-l-0 border-line-2 bg-panel-2 px-3 font-mono text-sm text-neon hover:bg-neon hover:text-on-neon">
            搜索
          </button>
        </form>

        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <ExternalLink href={SUBMIT_URL} className="btn-primary px-3! py-1.5! text-xs! sm:px-4! sm:py-2! sm:text-sm!">
            + 提交漏洞
          </ExternalLink>
        </div>
      </div>
      <nav aria-label="主导航" className="border-t border-line bg-panel/60">
        <NavLinks />
      </nav>
    </header>
  );
}
