import raw from "../../data/vulns.json";
import type { Vulnerability } from "./types";

const all = (raw as Vulnerability[]).slice();

/** Newest first (by createdAt, then id). */
const byNewest = (a: Vulnerability, b: Vulnerability) =>
  b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id);

/** Highest DS first, newest breaks ties. */
const byDs = (a: Vulnerability, b: Vulnerability) =>
  b.dumbnessScore - a.dumbnessScore || byNewest(a, b);

export function getAllVulns(): Vulnerability[] {
  return all.slice().sort(byNewest);
}

export function getVuln(id: string): Vulnerability | undefined {
  return all.find((v) => v.id === id);
}

export function getLatest(n = 10): Vulnerability[] {
  return getAllVulns().slice(0, n);
}

export function getTopDs(n = 10): Vulnerability[] {
  return all.slice().sort(byDs).slice(0, n);
}

export function getYears(): number[] {
  return Array.from(new Set(all.map((v) => v.year))).sort((a, b) => b - a);
}

export interface Stats {
  total: number;
  averageDs: number;
  year: number | null;
  dumbestOfYear: Vulnerability | null;
  realCount: number;
}

export function getStats(): Stats {
  const total = all.length;
  const averageDs = total ? all.reduce((s, v) => s + v.dumbnessScore, 0) / total : 0;
  const years = getYears();
  const year = years[0] ?? null;
  const dumbestOfYear = year ? all.filter((v) => v.year === year).sort(byDs)[0] ?? null : null;
  return { total, averageDs, year, dumbestOfYear, realCount: all.filter((v) => !v.example).length };
}

export function getDumbestEver(n = 10): Vulnerability[] {
  return getTopDs(n);
}

export function getBaffling(n = 10): Vulnerability[] {
  return all
    .filter((v) => v.vendorReply)
    .sort((a, b) => {
      const t = Number(b.type === "厂商迷惑行为") - Number(a.type === "厂商迷惑行为");
      return byDs(a, b) || t;
    })
    .slice(0, n);
}

export interface SubmitterRank {
  submitter: string;
  count: number;
  averageDs: number;
  maxDs: number;
  top: Vulnerability;
  /** 最早一条的创建时间（用于“首位提交者”） */
  firstAt: string;
  /** 全部条目都是虚构示例 */
  example: boolean;
}

export function getContributors(n = 10): SubmitterRank[] {
  const map = new Map<string, Vulnerability[]>();
  for (const v of all) map.set(v.submitter, [...(map.get(v.submitter) ?? []), v]);
  return Array.from(map.entries())
    .map(([submitter, list]) => {
      const sorted = list.slice().sort(byDs);
      return {
        submitter,
        count: list.length,
        averageDs: list.reduce((s, v) => s + v.dumbnessScore, 0) / list.length,
        maxDs: sorted[0].dumbnessScore,
        top: sorted[0],
        firstAt: list.map((v) => v.createdAt).sort()[0],
        example: list.every((v) => v.example),
      };
    })
    .sort((a, b) => b.count - a.count || b.averageDs - a.averageDs || a.submitter.localeCompare(b.submitter))
    .slice(0, n);
}

export function countByType(): Array<{ type: string; count: number }> {
  const m = new Map<string, number>();
  for (const v of all) m.set(v.type, (m.get(v.type) ?? 0) + 1);
  return Array.from(m.entries())
    .map(([type, count]) => ({ type, count }))
    .sort((a, b) => b.count - a.count);
}

export function formatDate(iso: string): string {
  return iso.slice(0, 10);
}
