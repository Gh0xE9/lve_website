import Link from "next/link";
import type { Vulnerability } from "@/lib/types";
import { formatDate } from "@/lib/vulns";
import { DsBadge } from "./DsBadge";
import { ExampleTag, TypeTag } from "./TypeTag";

/** 正式漏洞库风格的记录表：桌面端是表格，手机端折叠为记录卡片。 */
export function RecordTable({
  rows,
  caption,
  showRank = false,
}: {
  rows: Vulnerability[];
  caption: string;
  showRank?: boolean;
}) {
  if (rows.length === 0) {
    return <p className="px-4 py-8 text-center font-mono text-sm text-muted">暂无记录。</p>;
  }
  return (
    <>
      <table className="hidden w-full border-collapse text-left text-sm md:table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-line font-mono text-[11px] uppercase tracking-widest text-muted">
            {showRank && <th className="w-10 px-4 py-2 font-medium">#</th>}
            <th scope="col" className="w-[8.5rem] px-4 py-2 font-medium">编号</th>
            <th scope="col" className="px-4 py-2 font-medium">标题 / 产品</th>
            <th scope="col" className="w-28 px-4 py-2 font-medium">类型</th>
            <th scope="col" className="w-28 px-4 py-2 font-medium">DS</th>
            <th scope="col" className="w-28 px-4 py-2 font-medium">收录日期</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((v, i) => (
            <tr key={v.id} className="border-b border-line/70 align-top transition-colors last:border-b-0 hover:bg-neon/5">
              {showRank && <td className="px-4 py-3 font-mono text-muted tabular-nums">{i + 1}</td>}
              <td className="whitespace-nowrap px-4 py-3 font-mono">
                <Link href={`/vulns/${v.id}`} className="font-semibold text-neon no-underline hover:underline">
                  {v.id}
                </Link>
              </td>
              <td className="px-4 py-3">
                <Link href={`/vulns/${v.id}`} className="font-medium text-fg no-underline hover:text-neon">
                  {v.title}
                </Link>{" "}
                {v.example && <ExampleTag />}
                <div className="mt-0.5 text-xs text-muted">{v.product}</div>
              </td>
              <td className="px-4 py-3"><TypeTag type={v.type} /></td>
              <td className="px-4 py-3"><DsBadge score={v.dumbnessScore} /></td>
              <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-muted">{formatDate(v.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="divide-y divide-line/70 md:hidden" aria-label={caption}>
        {rows.map((v, i) => (
          <li key={v.id} className="px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <Link href={`/vulns/${v.id}`} className="font-mono text-sm font-semibold text-neon no-underline">
                {showRank && <span className="mr-2 text-muted">#{i + 1}</span>}
                {v.id}
              </Link>
              <DsBadge score={v.dumbnessScore} />
            </div>
            <Link href={`/vulns/${v.id}`} className="mt-1 block font-medium leading-snug text-fg no-underline">
              {v.title}
            </Link>
            <div className="mt-1 text-xs text-muted">{v.product}</div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <TypeTag type={v.type} />
              {v.example && <ExampleTag />}
              <span className="font-mono text-xs text-muted">{formatDate(v.createdAt)}</span>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
