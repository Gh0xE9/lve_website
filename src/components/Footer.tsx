import Link from "next/link";
import { ISSUES_URL, REPO, REPO_URL, SITE_FULL_NAME, SITE_SUBTITLE, SUBMIT_URL } from "@/lib/site";
import { ExternalLink } from "./ExternalLink";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-panel/70">
      <div className="shell grid gap-8 py-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-mono text-base font-bold text-fg">
            LVE <span className="text-muted">·</span> <span className="text-neon">{SITE_SUBTITLE}</span>
          </p>
          <p className="mt-1 font-mono text-xs text-muted">{SITE_FULL_NAME}</p>
          <p className="mt-4 max-w-md text-xs leading-6 text-muted">
            LVE 是娱乐性、社区性质的项目，不替代也不隶属于 CVE / CNVD / NVD。所有收录内容均为公开信息，
            不含任何利用代码。若有人拿公开内容去做违法利用，后果由其本人及提交者自行承担，与本站及维护者无关。
            详见 <Link href="/about#disclaimer" className="text-neon">免责声明</Link>。
          </p>
        </div>
        <nav aria-label="站内链接">
          <p className="label-mono mb-3">站内</p>
          <ul className="space-y-2 text-sm">
            <li><Link href="/vulns" className="text-fg/90 no-underline hover:text-neon">漏洞库</Link></li>
            <li><Link href="/hall-of-fame" className="text-fg/90 no-underline hover:text-neon">名人堂</Link></li>
            <li><Link href="/scoring" className="text-fg/90 no-underline hover:text-neon">评分标准</Link></li>
            <li><Link href="/submit" className="text-fg/90 no-underline hover:text-neon">提交规范</Link></li>
            <li><Link href="/about" className="text-fg/90 no-underline hover:text-neon">关于与收录标准</Link></li>
          </ul>
        </nav>
        <nav aria-label="GitHub 链接">
          <p className="label-mono mb-3">GitHub</p>
          <ul className="space-y-2 text-sm">
            <li><ExternalLink href={SUBMIT_URL} className="text-fg/90 no-underline hover:text-neon">提交新条目</ExternalLink></li>
            <li><ExternalLink href={ISSUES_URL} className="text-fg/90 no-underline hover:text-neon">全部 Issues</ExternalLink></li>
            <li><ExternalLink href={REPO_URL} className="font-mono text-fg/90 no-underline hover:text-neon">{REPO}</ExternalLink></li>
          </ul>
        </nav>
      </div>
      <div className="shell border-t border-line py-4 text-center font-mono text-[11px] text-muted">
        LVE · 数据来自 GitHub Issues · 仅供娱乐，请勿当真，更请勿当真去攻击任何人
      </div>
    </footer>
  );
}
