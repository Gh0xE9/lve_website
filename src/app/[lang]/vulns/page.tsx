import type { Metadata } from "next";
import { Suspense } from "react";
import { VulnExplorer } from "@/components/VulnExplorer";
import { alternates, getDict, langOf } from "@/lib/i18n";
import { localizeVuln } from "@/lib/localize";
import { getAllVulns, getYears } from "@/lib/vulns";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const lang = await langOf(params);
  const t = getDict(lang).vulns;
  return { title: t.metaTitle, description: t.metaDesc, alternates: alternates(lang, "/vulns") };
}

export default async function VulnsPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = await langOf(params);
  const t = getDict(lang).vulns;
  const items = getAllVulns().map((v) => localizeVuln(v, lang));
  return (
    <div>
      <p className="eyebrow">{t.eyebrow}</p>
      <h1 className="h-page mt-1">{t.title}</h1>
      <p className="measure mt-2 mb-6 text-sm leading-6 text-muted sm:text-base">{t.intro}</p>
      <Suspense fallback={<p className="text-sm text-muted">{getDict(lang).common.loading}</p>}>
        <VulnExplorer items={items} years={getYears()} lang={lang} />
      </Suspense>
    </div>
  );
}
