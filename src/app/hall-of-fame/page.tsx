import type { Metadata } from "next";
import Link from "next/link";
import { DsBadge } from "@/components/DsBadge";
import { RecordTable } from "@/components/RecordTable";
import { ExternalLink } from "@/components/ExternalLink";
import { getBaffling, getConfidentSubmitters, getDumbestEver } from "@/lib/vulns";

export const metadata: Metadata = {
  title: "名人堂",
  description: "LVE 名人堂：最弱智洞、最迷惑厂商回复、最自信提交者三个榜单。",
  alternates: { canonical: "/hall-of-fame" },
};

export default function HallOfFamePage() {
  const dumbest = getDumbestEver(10);
  const baffling = getBaffling(10);
  const submitters = getConfidentSubmitters(10);

  return (
    <div className="space-y-8">
      <header>
        <p className="label-mono text-neon">HALL OF FAME</p>
        <h1 className="mt-1 font-mono text-3xl font-black text-fg">名人堂</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">三个榜单，记录这个平台上最值得被铭记的瞬间。榜单随数据同步自动更新。</p>
      </header>

      <section className="panel" aria-labelledby="h1">
        <h2 id="h1" className="panel-title"><span>🏆 最弱智洞 · Dumbest</span><span className="normal-case tracking-normal">按 DS 排序</span></h2>
        <RecordTable rows={dumbest} caption="最弱智洞榜" showRank />
      </section>

      <section className="panel" aria-labelledby="h2">
        <h2 id="h2" className="panel-title"><span>💬 最迷惑厂商回复 · Most Baffling Reply</span><span className="normal-case tracking-normal">按 DS 排序</span></h2>
        {baffling.length === 0 ? (
          <p className="px-4 py-8 text-center font-mono text-sm text-muted">暂无带厂商回复的条目。</p>
        ) : (
          <ol>
            {baffling.map((v, i) => (
              <li key={v.id} className="border-b border-line/70 px-4 py-4 last:border-b-0">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-sm text-muted tabular-nums">#{i + 1}</span>
                  <Link href={`/vulns/${v.id}`} className="font-mono text-sm font-semibold text-neon no-underline hover:underline">{v.id}</Link>
                  <DsBadge score={v.dumbnessScore} />
                  <span className="text-sm text-muted">{v.product}</span>
                </div>
                <p className="mt-2 text-sm font-medium text-fg">{v.title}</p>
                <blockquote className="mt-2 whitespace-pre-wrap break-words border-l-4 border-amber bg-amber/5 px-4 py-2.5 text-[15px] leading-7 text-fg/90">
                  {v.vendorReply}
                </blockquote>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="panel" aria-labelledby="h3">
        <h2 id="h3" className="panel-title"><span>😎 最自信提交者 · Most Confident Submitter</span><span className="normal-case tracking-normal">按收录数、平均 DS</span></h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
            <caption className="sr-only">最自信提交者榜</caption>
            <thead>
              <tr className="border-b border-line font-mono text-[11px] uppercase tracking-widest text-muted">
                <th scope="col" className="w-10 px-4 py-2 font-medium">#</th>
                <th scope="col" className="px-4 py-2 font-medium">提交者</th>
                <th scope="col" className="w-20 px-4 py-2 font-medium">收录</th>
                <th scope="col" className="w-24 px-4 py-2 font-medium">平均 DS</th>
                <th scope="col" className="px-4 py-2 font-medium">代表作</th>
              </tr>
            </thead>
            <tbody>
              {submitters.map((s, i) => (
                <tr key={s.submitter} className="border-b border-line/70 align-top last:border-b-0">
                  <td className="px-4 py-3 font-mono text-muted tabular-nums">{i + 1}</td>
                  <td className="px-4 py-3 font-mono">
                    {s.top.example ? s.submitter : <ExternalLink href={`https://github.com/${encodeURIComponent(s.submitter)}`} className="text-neon">@{s.submitter}</ExternalLink>}
                  </td>
                  <td className="px-4 py-3 font-mono tabular-nums">{s.count}</td>
                  <td className="px-4 py-3 font-mono tabular-nums">{s.averageDs.toFixed(1)}</td>
                  <td className="px-4 py-3">
                    <Link href={`/vulns/${s.top.id}`} className="font-mono text-xs text-neon no-underline hover:underline">{s.top.id}</Link>{" "}
                    <span className="text-fg/90">{s.top.title}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
