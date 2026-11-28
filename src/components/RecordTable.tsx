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
}: {
  rows: Vulnerability[];
  lang: Locale;
  caption: string;
  showRank?: boolean;
}) {
  const c = getDict(lang).common;
  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b border-line bg-panel-2/40">
              {showRank && <th scope="col" className="th w-10">#</th>}
              <th scope="col" className="th w-40">{c.id}</th>
              <th scope="col" className="th">{c.title}</th>
              <th scope="col" className="th w-36">{c.product}</th>
              <th scope="col" className="th w-32">{c.type}</th>
              <th scope="col" className="th w-32">DS</th>
              <th scope="col" className="th w-40">{c.verdict}</th>
              <th scope="col" className="th w-28">{c.date}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((v, i) => (
              <tr key={v.id} className="row-hover border-b border-line/70 align-top last:border-b-0">
                {showRank && <td className="px-4 py-3.5 font-mono text-xs text-muted tabular-nums">{i + 1}</td>}
                <td className="whitespace-nowrap px-4 py-3.5">
                  <Link href={lp(lang, `/vulns/${v.id}`)} className="font-mono text-[13px] font-semibold text-neon no-underline hover:underline">{v.id}</Link>
                </td>
                <td className="px-4 py-3.5">
                  <Link href={lp(lang, `/vulns/${v.id}`)} className="font-medium leading-snug text-fg no-underline hover:text-neon">{v.title}</Link>{" "}
                  {v.example && <ExampleTag lang={lang} />}
                </td>
                <td className="px-4 py-3.5 text-sm text-fg/90">{v.product}</td>
                <td className="px-4 py-3.5"><TypeTag type={v.type} lang={lang} /></td>
                <td className="px-4 py-3.5"><DsBadge score={v.dumbnessScore} lang={lang} showLabel={false} /></td>
                <td className="px-4 py-3.5"><VerdictChip verdict={v.verdict} lang={lang} /></td>
                <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-muted">{formatDate(v.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="divide-y divide-line/70 md:hidden" aria-label={caption}>
        {rows.map((v, i) => (
          <li key={v.id} className="px-4 py-3.5">
            <div className="flex items-center justify-between gap-2">
              <Link href={lp(lang, `/vulns/${v.id}`)} className="font-mono text-[13px] font-semibold text-neon no-underline">
                {showRank && <span className="mr-2 text-muted">#{i + 1}</span>}
                {v.id}
              </Link>
              <DsBadge score={v.dumbnessScore} lang={lang} showLabel={false} />
            </div>
            <Link href={lp(lang, `/vulns/${v.id}`)} className="mt-1.5 block font-medium leading-snug text-fg no-underline">
              {v.title}
            </Link>
            <div className="mt-1 text-xs text-muted">{v.product}</div>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <VerdictChip verdict={v.verdict} lang={lang} />
              <TypeTag type={v.type} lang={lang} />
              {v.example && <ExampleTag lang={lang} />}
              <span className="font-mono text-xs text-muted">{formatDate(v.createdAt)}</span>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
