"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Select } from "@/components/Select";
import { tierOf } from "@/lib/ds";
import { fmt, getDict, type Locale } from "@/lib/i18n";
import { typeLabel } from "@/lib/localize";
import { VULN_TYPES, type Vulnerability } from "@/lib/types";
import { clampPage, PAGE_SIZES, Pager } from "./Pager";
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

function isTier(v: string | null): v is Tier {
  return v !== null && (TIER_KEYS as string[]).includes(v);
}

function isSort(v: string | null): v is Sort {
  return v === "new" || v === "ds";
}

function parseSize(v: string | null): number {
  const n = parseInt(v ?? "", 10);
  return (PAGE_SIZES as readonly number[]).includes(n) ? n : 20;
}

export function VulnExplorer({ items, years, lang }: { items: Vulnerability[]; years: number[]; lang: Locale }) {
  const t = getDict(lang).vulns;
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  const q = sp.get("q") ?? "";
  const initialType = sp.get("type") ?? "all";
  const type = (VULN_TYPES as readonly string[]).includes(initialType) ? initialType : "all";
  const year = years.some((y) => String(y) === sp.get("year")) ? (sp.get("year") as string) : "all";
  const tier: Tier = isTier(sp.get("tier")) ? (sp.get("tier") as Tier) : "all";
  const sort: Sort = isSort(sp.get("sort")) ? (sp.get("sort") as Sort) : "new";
  const pageSize = parseSize(sp.get("size"));

  const replace = useCallback(
    (patch: Record<string, string | undefined>, resetPage: boolean) => {
      const next = new URLSearchParams(sp.toString());
      for (const [k, v] of Object.entries(patch)) {
        const omit =
          v === undefined ||
          v === "" ||
          (k !== "q" && v === "all") ||
          (k === "sort" && v === "new") ||
          (k === "size" && v === "20") ||
          (k === "page" && v === "1");
        if (omit) next.delete(k);
        else next.set(k, v);
      }
      if (resetPage) next.delete("page");
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [sp, pathname, router],
  );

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

  const page = clampPage(parseInt(sp.get("page") ?? "1", 10), results.length, pageSize);
  const pageRows = results.slice((page - 1) * pageSize, page * pageSize);

  const dirty = q !== "" || type !== "all" || year !== "all" || tier !== "all" || sort !== "new";
  const reset = () => replace({ q: "", type: "all", year: "all", tier: "all", sort: "new", page: "1" }, true);

  const tierLabel = (k: Tier) => (k === "all" ? t.allDs : t.tiers[k]);

  return (
    <div className="space-y-4">
      <form role="search" aria-label={t.filterAria} onSubmit={(e) => e.preventDefault()} className="panel space-y-4 p-4 sm:p-5">
        <div>
          <label htmlFor="f-q" className="label-mono mb-1.5 block">{t.keyword}</label>
          <input id="f-q" type="search" value={q} onChange={(e) => replace({ q: e.target.value }, true)} placeholder={t.keywordPh} className="field" />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="f-type" className="label-mono mb-1.5 block">{t.typeLabel}</label>
            <Select
              id="f-type"
              aria-label={t.typeLabel}
              value={type}
              onChange={(v) => replace({ type: v }, true)}
              options={[{ value: "all", label: t.all }, ...VULN_TYPES.map((x) => ({ value: x, label: typeLabel(x, lang) }))]}
            />
          </div>
          <div>
            <label htmlFor="f-year" className="label-mono mb-1.5 block">{t.yearLabel}</label>
            <Select
              id="f-year"
              aria-label={t.yearLabel}
              value={year}
              onChange={(v) => replace({ year: v }, true)}
              options={[{ value: "all", label: t.all }, ...years.map((y) => ({ value: String(y), label: String(y) }))]}
            />
          </div>
          <div>
            <label htmlFor="f-sort" className="label-mono mb-1.5 block">{t.sortLabel}</label>
            <Select
              id="f-sort"
              aria-label={t.sortLabel}
              value={sort}
              onChange={(v) => replace({ sort: v }, true)}
              options={[{ value: "new", label: t.sortNew }, { value: "ds", label: t.sortDs }]}
            />
          </div>
        </div>
        <div>
          <p className="label-mono mb-1.5">{t.dsLabel}</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label={t.dsLabel}>
            {TIER_KEYS.map((k) => {
              const dsTier = k === "all" ? null : tierOf(k);
              const active = tier === k;
              return (
                <button
                  key={k}
                  type="button"
                  aria-pressed={active}
                  data-tier={dsTier ?? undefined}
                  onClick={() => replace({ tier: k }, true)}
                  className={
                    dsTier
                      ? `ds-filter ${active ? "is-active" : ""}`
                      : `rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          active ? "border-neon bg-neon/12 text-neon" : "border-line-2 bg-panel text-fg/80 hover:border-neon/60 hover:text-neon"
                        }`
                  }
                >
                  {tierLabel(k)}
                </button>
              );
            })}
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
          <RecordTable rows={pageRows} lang={lang} caption={t.tableAria} />
          <div className="border-t border-line">
            <Pager
              lang={lang}
              page={page}
              pageSize={pageSize}
              total={results.length}
              onPage={(n) => replace({ page: String(n) }, false)}
              onPageSize={(n) => replace({ size: String(n), page: "1" }, true)}
              showSize
            />
          </div>
        </div>
      )}
    </div>
  );
}
