import type { Metadata } from "next";
import { HofSections } from "@/components/HofSections";
import { SubmitCta } from "@/components/SubmitCta";
import { alternates, getDict, langOf } from "@/lib/i18n";
import { localizeVuln } from "@/lib/localize";
import { getAllVulns, getBaffling, getContributors, getDumbestEver } from "@/lib/vulns";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langOf(params);
  const t = getDict(lang).hof;
  return { title: t.metaTitle, description: t.metaDesc, alternates: alternates(lang, "/hall-of-fame") };
}

export default async function HallOfFamePage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params);
  const t = getDict(lang).hof;
  const catalog = getAllVulns().length;
  const dumbest = getDumbestEver(catalog).map((v) => localizeVuln(v, lang));
  const baffling = getBaffling(catalog).map((v) => localizeVuln(v, lang));
  const people = getContributors(catalog);
  const firstAt = people.length ? people.reduce((a, b) => (a.firstAt <= b.firstAt ? a : b)).submitter : null;
  const maxDs = people.length ? people.reduce((a, b) => (a.maxDs >= b.maxDs ? a : b)).submitter : null;

  return (
    <div className="space-y-10">
      <header>
        <p className="eyebrow">{t.eyebrow}</p>
        <h1 className="h-page mt-1">{t.title}</h1>
        <p className="measure mt-2 text-sm leading-6 text-muted sm:text-base">{t.intro}</p>
      </header>

      <HofSections lang={lang} people={people} dumbest={dumbest} baffling={baffling} firstAt={firstAt} maxDs={maxDs} />

      {people.length > 0 && <SubmitCta lang={lang} title={t.joinTitle} body={t.joinBody} compact />}
    </div>
  );
}
