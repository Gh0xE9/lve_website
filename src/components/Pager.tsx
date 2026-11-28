"use client";

import { fmt, getDict, type Locale } from "@/lib/i18n";

export const PAGE_SIZES = [20, 50, 100] as const;

export function clampPage(page: number, total: number, size: number): number {
  const pages = Math.max(1, Math.ceil(total / size) || 1);
  if (!Number.isFinite(page) || page < 1) return 1;
  return Math.min(page, pages);
}

/** 页码条：1 … 4 5 6 … 20 */
export function pageItems(page: number, pages: number): Array<number | "ellipsis"> {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const set = new Set<number>([1, pages, page, page - 1, page + 1]);
  if (page <= 3) [2, 3, 4].forEach((n) => set.add(n));
  if (page >= pages - 2) [pages - 3, pages - 2, pages - 1].forEach((n) => set.add(n));
  const nums = [...set].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  const out: Array<number | "ellipsis"> = [];
  for (let i = 0; i < nums.length; i += 1) {
    if (i > 0 && nums[i] - nums[i - 1] > 1) out.push("ellipsis");
    out.push(nums[i]);
  }
  return out;
}

export function Pager({
  lang,
  page,
  pageSize,
  total,
  onPage,
  onPageSize,
  showSize = false,
}: {
  lang: Locale;
  page: number;
  pageSize: number;
  total: number;
  onPage: (page: number) => void;
  onPageSize?: (size: number) => void;
  showSize?: boolean;
}) {
  const t = getDict(lang).common.pager;
  const pages = Math.max(1, Math.ceil(total / pageSize) || 1);
  const current = clampPage(page, total, pageSize);
  const from = total === 0 ? 0 : (current - 1) * pageSize + 1;
  const to = Math.min(total, current * pageSize);
  const items = pageItems(current, pages);

  if (total === 0) return null;

  return (
    <nav className="pager" aria-label={t.pageAria}>
      <p className="pager-meta" role="status" aria-live="polite">
        {fmt(t.showing, { from, to, total })}
      </p>
      <div className="pager-controls">
        {showSize && onPageSize && (
          <label className="pager-size">
            <span>{t.pageSize}</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSize(Number(e.target.value))}
              aria-label={t.pageSize}
            >
              {PAGE_SIZES.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </label>
        )}
        {pages > 1 && (
          <>
            <button type="button" className="pager-btn" disabled={current <= 1} onClick={() => onPage(current - 1)}>
              {t.prev}
            </button>
            {items.map((it, i) =>
              it === "ellipsis" ? (
                <span key={`e${i}`} className="pager-ellipsis" aria-hidden="true">…</span>
              ) : (
                <button
                  key={it}
                  type="button"
                  className="pager-btn"
                  aria-label={fmt(t.goto, { n: it })}
                  aria-current={it === current ? "page" : undefined}
                  onClick={() => onPage(it)}
                >
                  {it}
                </button>
              ),
            )}
            <button type="button" className="pager-btn" disabled={current >= pages} onClick={() => onPage(current + 1)}>
              {t.next}
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
