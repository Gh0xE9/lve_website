import Link from "next/link";
import { fmt, getDict, lp, type Locale } from "@/lib/i18n";
import { ISSUES_URL, REPO, REPO_URL, SUBMIT_URL } from "@/lib/site";
import { ExternalLink } from "./ExternalLink";

export function Footer({ lang }: { lang: Locale }) {
  const d = getDict(lang);
  const f = d.footer;
  const link = "text-fg/80 no-underline transition-colors hover:text-neon";
  const head = "label-mono mb-3";
  return (
    <footer className="mt-16 border-t border-line bg-panel">
      <div className="shell grid gap-10 py-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1fr]">
        <div className="sm:col-span-2 lg:col-span-1">
          <p className="text-lg font-bold tracking-tight text-fg">
            LVE <span className="mx-1 text-muted">·</span> {d.site.subtitle}
          </p>
          <p className="mt-1 text-xs text-muted">{d.site.full}</p>
          <p className="mt-4 max-w-md text-xs leading-6 text-muted">{f.blurb}</p>
        </div>
        <nav aria-label={f.colAbout}>
          <p className={head}>{f.colAbout}</p>
          <ul className="space-y-2 text-sm">
            <li><Link href={lp(lang, "/about")} className={link}>{f.aboutLink}</Link></li>
            <li><Link href={lp(lang, "/about") + "#criteria"} className={link}>{f.criteriaLink}</Link></li>
            <li><Link href={lp(lang, "/vulns")} className={link}>{f.registryLink}</Link></li>
            <li><Link href={lp(lang, "/hall-of-fame")} className={link}>{f.hofLink}</Link></li>
          </ul>
        </nav>
        <nav aria-label={f.colSubmit}>
          <p className={head}>{f.colSubmit}</p>
          <ul className="space-y-2 text-sm">
            <li><Link href={lp(lang, "/submit")} className={link}>{f.submitGuide}</Link></li>
            <li><ExternalLink href={SUBMIT_URL} className={link}>{f.submitNew}</ExternalLink></li>
            <li><ExternalLink href={ISSUES_URL} className={link}>{f.allIssues}</ExternalLink></li>
            <li><ExternalLink href={REPO_URL} className={`font-mono text-xs ${link}`}>{REPO}</ExternalLink></li>
          </ul>
        </nav>
        <nav aria-label={f.colScoring}>
          <p className={head}>{f.colScoring}</p>
          <ul className="space-y-2 text-sm">
            <li><Link href={lp(lang, "/scoring")} className={link}>{f.rubricLink}</Link></li>
            <li><Link href={lp(lang, "/scoring") + "#metrics"} className={link}>{f.metricsLink}</Link></li>
            <li><Link href={lp(lang, "/scoring") + "#calculator"} className={link}>{f.calcLink}</Link></li>
            <li><Link href={lp(lang, "/scoring") + "#vector"} className={link}>{f.vectorLink}</Link></li>
          </ul>
        </nav>
        <nav aria-label={f.colLegal}>
          <p className={head}>{f.colLegal}</p>
          <ul className="space-y-2 text-sm">
            <li><Link href={lp(lang, "/about") + "#disclaimer"} className={link}>{f.disclaimerLink}</Link></li>
            <li className="text-xs leading-5 text-muted">{f.notAffiliated}</li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-line">
        <p className="shell py-4 text-xs text-muted">{fmt(f.copyright, { year: new Date().getFullYear() })}</p>
      </div>
    </footer>
  );
}
