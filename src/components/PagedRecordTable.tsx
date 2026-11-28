"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Locale } from "@/lib/i18n";
import type { Vulnerability } from "@/lib/types";
import { clampPage, Pager } from "./Pager";
import { RecordTable } from "./RecordTable";

/**
 * 客户端分页表格。page 同步到 URL 的 `param`（默认 page），并保留其他查询参数。
 * 适合 SSG 页面：数据已在服务端传入，只切分页，不重新请求。
 */
export function PagedRecordTable({
  rows,
  lang,
  caption,
  pageSize = 10,
  param = "page",
  showRank = false,
  showSize = false,
}: {
  rows: Vulnerability[];
  lang: Locale;
  caption: string;
  pageSize?: number;
  param?: string;
  showRank?: boolean;
  showSize?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const size = pageSize;
  const raw = parseInt(sp.get(param) ?? "1", 10);
  const page = clampPage(raw, rows.length, size);
  const pages = Math.max(1, Math.ceil(rows.length / size) || 1);

  const setPage = useCallback(
    (next: number) => {
      const params = new URLSearchParams(sp.toString());
      const n = clampPage(next, rows.length, size);
      if (n <= 1) params.delete(param);
      else params.set(param, String(n));
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [sp, pathname, router, param, rows.length, size],
  );

  const slice = useMemo(() => {
    const start = (page - 1) * size;
    return rows.slice(start, start + size);
  }, [rows, page, size]);

  return (
    <>
      <RecordTable rows={slice} lang={lang} caption={caption} showRank={showRank} startRank={(page - 1) * size} />
      {(rows.length > size || pages > 1) && (
        <div className="border-t border-line">
          <Pager lang={lang} page={page} pageSize={size} total={rows.length} onPage={setPage} showSize={showSize} />
        </div>
      )}
    </>
  );
}
