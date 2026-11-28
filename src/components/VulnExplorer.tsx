"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { fmt, getDict, type Locale } from "@/lib/i18n";
import { typeLabel } from "@/lib/localize";
import { VULN_TYPES, type Vulnerability } from "@/lib/types";
import { RecordTable } from "./RecordTable";
import { SubmitCta } from "./SubmitCta";

type Tier = "all" | "1-3" | "4-6" | "7-8" | "9-10";
type Sort = "new" | "ds";
const TIER_KEYS: Tier[] = ["all", "1-3", "4-6", "7-8", "9-10"];

function inTier(score: number, t: Tier) {
  if (t === "all") return true;
  const [lo, hi] = t.split("-").map(Number);
  return score >= lo && score <= hi;
}

export function VulnExplorer({ items, years, lang }: { items: Vulnerability[]; years: number[]; lang: Locale }) {
  const t = getDict(lang).vulns;
  const sp = useSearchParams();
  const initialType = sp.get("type") ?? "all";
  const [q, setQ] = useState(sp.get("q") ?? "");
  const [type, setType] = useState<string>((VULN_TYPES as readonly string[]).includes(initialType) ? initialType : "all");
  const [year, setYear] = useState<string>("all");
  const [tier, setTier] = useState<Tier>("all");
  const [sort, setSort] = useState<Sort>("new");

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = items.filter((v) => {
      if (type !== "all" && v.type !== type) return false;
      if (year !== "all" && String(v.year) !== year) return false;
      if (!inTier(v.dumbnessScore, tier)) return false;
      if (!needle) return true;
      return [v.id, v.title, v.product, v.type, typeLabel(v.type, lang), v.summary || v.description, (v.whyHarmless ?? []).join(" "), v.verdict, v.vendorReply ?? "", v.submitter]
        .join("\n")
        .toLowerCase()
        .includes(needle);
    });
    return list.sort((a, b) =>
      sort === "ds"
        ? b.dumbnessScore - a.dumbnessScore || b.createdAt.localeCompare(a.createdAt)
        : b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id),
    );
  }, [items, q, type, year, tier, sort, lang]);

  const dirty = q !== "" || type !== "all" || year !== "all" || tier !== "all" || sort !== "new";
  const reset = () => {
    setQ("");
    setType("all");
    setYear("all");
    setTier("all");
    setSort("new");
  };

  const tierLabel = (k: Tier) => (k === "all" ? t.allDs : t.tiers[k]);

  return (
    <div className="space-y-4">
      <form role="search" aria-label={t.filterAria} onSubmit={(e) => e.preventDefault()} className="panel space-y-4 p-4 sm:p-5">
        <div>
          <label htmlFor="f-q" className="label-mono mb-1.5 block">{t.keyword}</label>
          <input id="f-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.keywordPh} className="field" />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="f-type" className="label-mono mb-1.5 block">{t.typeLabel}</label>
            <select id="f-type" value={type} onChange={(e) => setType(e.target.value)} className="field">
              <option value="all">{t.all}</option>
              {VULN_TYPES.map((x) => (<option key={x} value={x}>{typeLabel(x, lang)}</option>))}
            </select>
          </div>
          <div>
            <label htmlFor="f-year" className="label-mono mb-1.5 block">{t.yearLabel}</label>
            <select id="f-year" value={year} onChange={(e) => setYear(e.target.value)} className="field">
              <option value="all">{t.all}</option>
              {years.map((y) => (<option key={y} value={y}>{y}</option>))}
            </select>
          </div>
          <div>
            <label htmlFor="f-sort" className="label-mono mb-1.5 block">{t.sortLabel}</label>
            <select id="f-sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="field">
              <option value="new">{t.sortNew}</option>
              <option value="ds">{t.sortDs}</option>
            </select>
          </div>
        </div>
        <div>
          <p className="label-mono mb-1.5">{t.dsLabel}</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label={t.dsLabel}>
            {TIER_KEYS.map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={tier === k}
                onClick={() => setTier(k)}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  tier === k ? "border-neon bg-neon/12 text-neon" : "border-line-2 bg-panel text-fg/80 hover:border-neon/60 hover:text-neon"
                }`}
              >
                {tierLabel(k)}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
          <p className="text-sm text-muted" role="status" aria-live="polite">{fmt(t.count, { n: results.length })}</p>
          {dirty && (
            <button type="button" onClick={reset} className="text-sm font-medium text-neon hover:underline">{t.reset}</button>
          )}
        </div>
      </form>

      {results.length === 0 ? (
        <SubmitCta lang={lang} title={t.noResultsTitle} body={t.noResultsBody} />
      ) : (
        <div className="panel">
          <RecordTable rows={results} lang={lang} caption={t.tableAria} />
        </div>
      )}
    </div>
  );
}
