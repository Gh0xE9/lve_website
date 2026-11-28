import Link from "next/link";
import { getDict, lp, type Locale } from "@/lib/i18n";
import { ISSUES_URL, REPO, REPO_URL, SUBMIT_URL } from "@/lib/site";
import { ExternalLink } from "./ExternalLink";

export function Footer({ lang }: { lang: Locale }) {
  const d = getDict(lang);
  const f = d.footer;
  const link = "text-fg/85 no-underline transition-colors hover:text-neon";
  return (
    <footer className="mt-20 border-t border-line bg-panel/60">
      <div className="shell grid gap-10 py-12 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <p className="text-lg font-bold tracking-tight text-fg">
            LVE <span className="mx-1 text-muted">·</span> <span className="text-neon">{d.site.subtitle}</span>
          </p>
          <p className="mt-1 text-xs text-muted">{d.site.full}</p>
          <p className="mt-4 max-w-md text-xs leading-6 text-muted">
            {f.blurb} <Link href={lp(lang, "/about") + "#disclaimer"} className="text-neon">{f.disclaimer}</Link>
          </p>
        </div>
        <nav aria-label={d.a11y.siteLinks}>
          <p className="label-mono mb-3">{f.site}</p>
          <ul className="space-y-2 text-sm">
            <li><Link href={lp(lang, "/vulns")} className={link}>{d.nav.vulns}</Link></li>
            <li><Link href={lp(lang, "/hall-of-fame")} className={link}>{d.nav.hof}</Link></li>
            <li><Link href={lp(lang, "/scoring")} className={link}>{d.nav.scoring}</Link></li>
            <li><Link href={lp(lang, "/submit")} className={link}>{d.nav.submit}</Link></li>
            <li><Link href={lp(lang, "/about")} className={link}>{f.aboutShort}</Link></li>
          </ul>
        </nav>
        <nav aria-label={d.a11y.githubLinks}>
          <p className="label-mono mb-3">GitHub</p>
          <ul className="space-y-2 text-sm">
            <li><ExternalLink href={SUBMIT_URL} className={link}>{f.submitNew}</ExternalLink></li>
            <li><ExternalLink href={ISSUES_URL} className={link}>{f.allIssues}</ExternalLink></li>
            <li><ExternalLink href={REPO_URL} className={`font-mono ${link}`}>{REPO}</ExternalLink></li>
          </ul>
        </nav>
      </div>
      <div className="shell border-t border-line py-4 text-center text-[11px] text-muted">{f.bottom}</div>
    </footer>
  );
}
