"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { VULN_TYPES, type Vulnerability } from "@/lib/types";
import { DsBadge } from "./DsBadge";
import { ExampleTag, TypeTag } from "./TypeTag";

type Tier = "all" | "1-3" | "4-6" | "7-8" | "9-10";
type Sort = "new" | "ds";

const TIERS: Array<{ v: Tier; label: string }> = [
  { v: "all", label: "全部 DS" },
  { v: "1-3", label: "1-3 轻度" },
  { v: "4-6", label: "4-6 中度" },
  { v: "7-8", label: "7-8 重度" },
  { v: "9-10", label: "9-10 离谱" },
];

function inTier(score: number, t: Tier) {
  if (t === "all") return true;
  const [lo, hi] = t.split("-").map(Number);
  return score >= lo && score <= hi;
}

const field =
  "w-full border border-line-2 bg-panel px-3 py-2 font-mono text-sm text-fg focus:border-neon focus:outline-none";

export function VulnExplorer({ items, years }: { items: Vulnerability[]; years: number[] }) {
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
      return [v.id, v.title, v.product, v.type, v.description, v.vendorReply ?? "", v.submitter]
        .join("\n")
        .toLowerCase()
        .includes(needle);
    });
    return list.sort((a, b) =>
      sort === "ds"
        ? b.dumbnessScore - a.dumbnessScore || b.createdAt.localeCompare(a.createdAt)
        : b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id),
    );
  }, [items, q, type, year, tier, sort]);

  const dirty = q !== "" || type !== "all" || year !== "all" || tier !== "all" || sort !== "new";
  const reset = () => {
    setQ("");
    setType("all");
    setYear("all");
    setTier("all");
    setSort("new");
  };

  return (
    <div>
      <form role="search" aria-label="筛选漏洞" onSubmit={(e) => e.preventDefault()} className="panel p-4">
        <div className="grid gap-3 md:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
          <div>
            <label htmlFor="f-q" className="label-mono mb-1 block">关键词</label>
            <input id="f-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="编号 / 标题 / 产品 / 描述…" className={field} />
          </div>
          <div>
            <label htmlFor="f-type" className="label-mono mb-1 block">类型</label>
            <select id="f-type" value={type} onChange={(e) => setType(e.target.value)} className={field}>
              <option value="all">全部类型</option>
              {VULN_TYPES.map((t) => (<option key={t} value={t}>{t}</option>))}
            </select>
          </div>
          <div>
            <label htmlFor="f-year" className="label-mono mb-1 block">年份</label>
            <select id="f-year" value={year} onChange={(e) => setYear(e.target.value)} className={field}>
              <option value="all">全部年份</option>
              {years.map((y) => (<option key={y} value={y}>{y}</option>))}
            </select>
          </div>
          <div>
            <label htmlFor="f-ds" className="label-mono mb-1 block">DS 区间</label>
            <select id="f-ds" value={tier} onChange={(e) => setTier(e.target.value as Tier)} className={field}>
              {TIERS.map((t) => (<option key={t.v} value={t.v}>{t.label}</option>))}
            </select>
          </div>
          <div>
            <label htmlFor="f-sort" className="label-mono mb-1 block">排序</label>
            <select id="f-sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={field}>
              <option value="new">最新优先</option>
              <option value="ds">DS 从高到低</option>
            </select>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between gap-3 font-mono text-xs text-muted">
          <p role="status" aria-live="polite">
            匹配 <span className="text-neon">{results.length}</span> / {items.length} 条
          </p>
          {dirty && (
            <button type="button" onClick={reset} className="border border-line-2 px-3 py-1 text-fg hover:border-neon hover:text-neon">
              重置筛选
            </button>
          )}
        </div>
      </form>

      <div className="panel mt-4">
        {results.length === 0 ? (
          <p className="px-4 py-12 text-center font-mono text-sm text-muted">没有匹配的条目。换个关键词，或者自己去提交一个更弱智的。</p>
        ) : (
          <>
            <table className="hidden w-full border-collapse text-left text-sm md:table">
              <caption className="sr-only">LVE 漏洞库</caption>
              <thead>
                <tr className="border-b border-line font-mono text-[11px] uppercase tracking-widest text-muted">
                  <th scope="col" className="w-[8.5rem] px-4 py-2 font-medium">编号</th>
                  <th scope="col" className="px-4 py-2 font-medium">标题 / 产品</th>
                  <th scope="col" className="w-28 px-4 py-2 font-medium">类型</th>
                  <th scope="col" className="w-28 px-4 py-2 font-medium">DS</th>
                  <th scope="col" className="w-40 px-4 py-2 font-medium">提交者</th>
                  <th scope="col" className="w-28 px-4 py-2 font-medium">日期</th>
                </tr>
              </thead>
              <tbody>
                {results.map((v) => (
                  <tr key={v.id} className="border-b border-line/70 align-top hover:bg-neon/5 last:border-b-0">
                    <td className="whitespace-nowrap px-4 py-3 font-mono">
                      <Link href={`/vulns/${v.id}`} className="font-semibold text-neon no-underline hover:underline">{v.id}</Link>
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/vulns/${v.id}`} className="font-medium text-fg no-underline hover:text-neon">{v.title}</Link>{" "}
                      {v.example && <ExampleTag />}
                      <div className="mt-0.5 text-xs text-muted">{v.product}</div>
                    </td>
                    <td className="px-4 py-3"><TypeTag type={v.type} /></td>
                    <td className="px-4 py-3"><DsBadge score={v.dumbnessScore} /></td>
                    <td className="max-w-[10rem] truncate px-4 py-3 font-mono text-xs text-muted" title={v.submitter}>{v.submitter}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-muted">{v.createdAt.slice(0, 10)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <ul className="divide-y divide-line/70 md:hidden" aria-label="LVE 漏洞库">
              {results.map((v) => (
                <li key={v.id} className="px-4 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <Link href={`/vulns/${v.id}`} className="font-mono text-sm font-semibold text-neon no-underline">{v.id}</Link>
                    <DsBadge score={v.dumbnessScore} />
                  </div>
                  <Link href={`/vulns/${v.id}`} className="mt-1 block font-medium leading-snug text-fg no-underline">{v.title}</Link>
                  <div className="mt-1 text-xs text-muted">{v.product}</div>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <TypeTag type={v.type} />
                    {v.example && <ExampleTag />}
                    <span className="font-mono text-xs text-muted">{v.createdAt.slice(0, 10)}</span>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
