"use client";

import { useMemo, useState, type ReactNode } from "react";
import type { Locale } from "@/lib/i18n";
import { Pager } from "./Pager";

/** 本地分页（不写 URL）。列表不超过一页时不显示页码。 */
export function PagedList<T>({
  items,
  lang,
  pageSize,
  render,
}: {
  items: T[];
  lang: Locale;
  pageSize: number;
  render: (pageItems: T[], start: number) => ReactNode;
}) {
  const [page, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(items.length / pageSize) || 1);
  const current = Math.min(page, pages);
  const start = (current - 1) * pageSize;
  const slice = useMemo(() => items.slice(start, start + pageSize), [items, start, pageSize]);

  return (
    <>
      {render(slice, start)}
      {items.length > pageSize && (
        <div className="border-t border-line">
          <Pager lang={lang} page={current} pageSize={pageSize} total={items.length} onPage={setPage} />
        </div>
      )}
    </>
  );
}
