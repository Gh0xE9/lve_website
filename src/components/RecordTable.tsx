import Link from "next/link";
import type { Vulnerability } from "@/lib/types";
import { getDict, lp, type Locale } from "@/lib/i18n";
import { formatDate } from "@/lib/vulns";
import { DsBadge } from "./DsBadge";
import { ExampleTag, TypeTag } from "./TypeTag";
import { VerdictChip } from "./VerdictChip";

export function RecordTable({
  rows,
  lang,
  caption,
  showRank = false,
  startRank = 0,
}: {
  rows: Vulnerability[];
  lang: Locale;
  caption: string;
  showRank?: boolean;
  startRank?: number;
}) {
  const c = getDict(lang).common;
  return (
    <>
      <div className="hidden overflow-x-auto lg:block">
        <table className="vtable border-collapse text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b border-line bg-panel-2/40">
              {showRank && <th scope="col" className="th w-12">#</th>}
              <th scope="col" className="th">{c.id}</th>
              <th scope="col" className="th w-full">{c.title}</th>
              <th scope="col" className="th">{c.product}</th>
              <th scope="col" className="th hidden xl:table-cell">{c.type}</th>
              <th scope="col" className="th">DS</th>
              <th scope="col" className="th">{c.verdict}</th>
              <th scope="col" className="th">{c.date}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((v, i) => {
              const href = lp(lang, `/vulns/${v.id}`);
              return (
                <tr key={v.id} className="row-hover relative border-b border-line/70 last:border-b-0">
                  {showRank && <td className="px-4 py-3 font-mono text-xs text-muted tabular-nums">{startRank + i + 1}</td>}
                  <td className="px-4 py-3">
                    <Link
                      href={href}
                      aria-label={`${v.id} ${v.title}`}
                      className="font-mono text-[13px] font-semibold text-neon no-underline hover:underline after:absolute after:inset-0 after:z-10 after:content-['']"
                    >
                      {v.id}
                    </Link>
                  </td>
                  <td className="cell-title px-4 py-3">
                    {v.example && <><ExampleTag lang={lang} />{" "}</>}
                    <span title={v.title} className="title-clip font-medium text-fg">{v.title}</span>
                  </td>
                  <td className="max-w-[11rem] px-4 py-3 text-sm text-fg/90"><span className="title-clip" title={v.product}>{v.product}</span></td>
                  <td className="hidden px-4 py-3 xl:table-cell"><TypeTag type={v.type} lang={lang} /></td>
                  <td className="px-4 py-3"><DsBadge score={v.dumbnessScore} lang={lang} responsiveLabel /></td>
                  <td className="px-4 py-3"><VerdictChip verdict={v.verdict} lang={lang} /></td>
                  <td className="px-4 py-3 font-mono text-xs text-muted">{formatDate(v.createdAt)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ul className="divide-y divide-line/70 lg:hidden" aria-label={caption}>
        {rows.map((v, i) => (
          <li key={v.id} className="relative px-4 py-3.5">
            <Link href={lp(lang, `/vulns/${v.id}`)} className="absolute inset-0 z-10" aria-label={`${v.id} ${v.title}`} />
            <div className="flex items-center justify-between gap-2">
              <span className="whitespace-nowrap font-mono text-[13px] font-semibold text-neon">
                {showRank && <span className="mr-2 text-muted">#{startRank + i + 1}</span>}
                {v.id}
              </span>
              <DsBadge score={v.dumbnessScore} lang={lang} />
            </div>
            <p className="line-clamp-2 mt-1.5 font-medium leading-snug text-fg">{v.title}</p>
            <div className="mt-1 text-xs text-muted">{v.product}</div>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <VerdictChip verdict={v.verdict} lang={lang} />
              <TypeTag type={v.type} lang={lang} />
              {v.example && <ExampleTag lang={lang} />}
              <span className="whitespace-nowrap font-mono text-xs text-muted">{formatDate(v.createdAt)}</span>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
