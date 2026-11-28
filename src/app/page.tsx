import Link from "next/link";
import { RecordTable } from "@/components/RecordTable";
import { StatTile } from "@/components/StatTile";
import { DsBadge } from "@/components/DsBadge";
import { ExternalLink } from "@/components/ExternalLink";
import { countByType, getLatest, getStats, getTopDs } from "@/lib/vulns";
import { SITE_FULL_NAME, SITE_SUBTITLE, SITE_TAGLINE, SUBMIT_URL } from "@/lib/site";

export default function HomePage() {
  const stats = getStats();
  const latest = getLatest(10);
  const top = getTopDs(10);
  const types = countByType();
  const d = stats.dumbestOfYear;

  return (
    <div className="space-y-6">
      {/* Hero：紧凑，保证最新收录表格在首屏 */}
      <section aria-labelledby="hero-title" className="grid gap-4 lg:grid-cols-[1.35fr_1fr] lg:items-stretch">
        <div className="flex flex-col justify-center">
          <p className="label-mono text-neon">{SITE_FULL_NAME}</p>
          <h1 id="hero-title" className="mt-1 font-mono text-3xl font-black tracking-tight text-fg sm:text-4xl">
            LVE <span className="text-neon">{SITE_SUBTITLE}</span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-fg/85 sm:text-base">{SITE_TAGLINE}</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <ExternalLink href={SUBMIT_URL} className="btn-primary">+ 提交漏洞</ExternalLink>
            <Link href="/vulns" className="btn-ghost">浏览漏洞库 →</Link>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:gap-3" aria-label="统计">
          <StatTile label="总收录数">{stats.total}</StatTile>
          <StatTile label="平均 DS">{stats.averageDs.toFixed(1)}</StatTile>
          <StatTile
            label={stats.year ? `${stats.year} 最弱智` : "年度最弱智"}
            sub={d ? <Link href={`/vulns/${d.id}`} className="text-fg/80 no-underline hover:text-neon" title={d.title}>{d.title}</Link> : "—"}
          >
            {d ? <span className="text-base sm:text-xl">DS {d.dumbnessScore}</span> : "—"}
          </StatTile>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,22%)]">
        <section aria-labelledby="latest-title" className="panel min-w-0">
          <div className="panel-title">
            <h2 id="latest-title" className="text-inherit">最新收录 · Latest Records</h2>
            <Link href="/vulns" className="text-neon no-underline hover:underline">全部 {stats.total} 条 →</Link>
          </div>
          <RecordTable rows={latest} caption="最新收录的 LVE 条目" />
        </section>

        <aside className="space-y-6" aria-label="侧栏">
          <section aria-labelledby="top-title" className="panel">
            <div className="panel-title">
              <h2 id="top-title" className="text-inherit">DS Top 10</h2>
              <span className="normal-case tracking-normal">最弱智</span>
            </div>
            <ol>
              {top.map((v, i) => (
                <li key={v.id} className="flex items-start gap-3 border-b border-line/70 px-4 py-2.5 last:border-b-0">
                  <span className="w-5 pt-0.5 text-right font-mono text-xs text-muted tabular-nums">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <Link href={`/vulns/${v.id}`} className="block text-sm font-medium leading-snug text-fg no-underline hover:text-neon">
                      {v.title}
                    </Link>
                    <span className="font-mono text-[11px] text-muted">{v.id}</span>
                  </div>
                  <DsBadge score={v.dumbnessScore} showLabel={false} />
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="types-title" className="panel">
            <div className="panel-title"><h2 id="types-title" className="text-inherit">按类型</h2></div>
            <ul className="px-4 py-3 text-sm">
              {types.map((t) => (
                <li key={t.type} className="flex items-center justify-between py-1">
                  <Link href={`/vulns?type=${encodeURIComponent(t.type)}`} className="text-fg/90 no-underline hover:text-neon">{t.type}</Link>
                  <span className="font-mono text-muted tabular-nums">{t.count}</span>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>

      <section aria-labelledby="how-title" className="panel">
        <div className="panel-title"><h2 id="how-title" className="text-inherit">收录流程 · How it works</h2></div>
        <ol className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["01", "提交", "在 GitHub 用 Issue 模板填写：产品、类型、DS、描述，并勾选声明。"],
            ["02", "审核", "维护者检查是否属于娱乐向弱智洞，是否含利用代码或敏感数据。"],
            ["03", "关闭工单", "维护者关闭 Issue（Completed）即视为收录，自动分配 LVE 编号。"],
            ["04", "上站", "GitHub Actions 同步数据并提交，Vercel 自动重新部署，条目公开可见。"],
          ].map(([n, t, d]) => (
            <li key={n} className="bg-panel px-4 py-4">
              <p className="font-mono text-xs text-neon">STEP {n}</p>
              <p className="mt-1 font-semibold text-fg">{t}</p>
              <p className="mt-1 text-sm leading-6 text-muted">{d}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
