import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DsBadge, DsMeter } from "@/components/DsBadge";
import { DsBreakdown } from "@/components/DsBreakdown";
import { ExternalLink } from "@/components/ExternalLink";
import { ExampleTag, TypeTag } from "@/components/TypeTag";
import { dsMeta } from "@/lib/ds";
import { MAX_POINTS } from "@/lib/scoring";
import { SUBMIT_URL } from "@/lib/site";
import { formatDate, getAllVulns, getVuln } from "@/lib/vulns";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllVulns().map((v) => ({ id: v.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const v = getVuln(id);
  if (!v) return { title: "未找到" };
  const desc = v.description.replace(/\s+/g, " ").slice(0, 150);
  return {
    title: `${v.id} ${v.title}`,
    description: desc,
    alternates: { canonical: `/vulns/${v.id}` },
    openGraph: { title: `${v.id} · ${v.title}`, description: desc, type: "article", images: ["/opengraph-image"] },
    twitter: { card: "summary_large_image", title: `${v.id} · ${v.title}`, description: desc, images: ["/opengraph-image"] },
  };
}

function safeGithubUrl(u: string): string | null {
  try {
    const url = new URL(u);
    return url.protocol === "https:" && url.hostname === "github.com" ? url.toString() : null;
  } catch {
    return null;
  }
}

function Meta({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-line/70 px-4 py-3 last:border-b-0">
      <dt className="label-mono">{k}</dt>
      <dd className="mt-1 break-words text-sm text-fg">{children}</dd>
    </div>
  );
}

export default async function VulnPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const v = getVuln(id);
  if (!v) notFound();

  const all = getAllVulns().slice().sort((a, b) => a.id.localeCompare(b.id));
  const idx = all.findIndex((x) => x.id === v.id);
  const prev = idx > 0 ? all[idx - 1] : null;
  const next = idx < all.length - 1 ? all[idx + 1] : null;
  const issue = safeGithubUrl(v.issueUrl);
  const m = dsMeta(v.dumbnessScore);

  return (
    <article>
      <nav aria-label="面包屑" className="mb-4 font-mono text-xs text-muted">
        <Link href="/" className="no-underline hover:text-neon">首页</Link> / <Link href="/vulns" className="no-underline hover:text-neon">漏洞库</Link> / <span className="text-fg">{v.id}</span>
      </nav>

      <header className="border border-line bg-panel px-4 py-5 sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <p className="font-mono text-2xl font-black tracking-tight text-neon sm:text-3xl">{v.id}</p>
          <DsBadge score={v.dumbnessScore} />
          <TypeTag type={v.type} />
          {v.example && <ExampleTag />}
        </div>
        <h1 className="mt-3 text-xl font-bold leading-snug text-fg sm:text-2xl">{v.title}</h1>
        <p className="mt-1 text-sm text-muted">{v.product}</p>
        {v.dsVector && (
          <p className="mt-3 font-mono text-xs text-muted">
            <span className="mr-2 uppercase tracking-widest">DS Vector</span>
            <code className="break-all border border-line-2 bg-panel-2 px-2 py-1 text-fg">{v.dsVector}</code>
          </p>
        )}
      </header>

      {v.example && (
        <p role="note" className="measure mt-4 border border-amber/50 bg-amber/10 px-4 py-3 text-sm text-amber">
          这是随站点附带的<strong>虚构示例条目</strong>，产品、人物、回复均为编造，仅用于展示站点效果；真实条目收录后，示例会被自动替换。
        </p>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,22%)]">
        <div className="space-y-6">
          <section className="panel" aria-labelledby="d-desc">
            <h2 id="d-desc" className="panel-title">描述 · Description</h2>
            <p className="measure whitespace-pre-wrap break-words px-4 py-4 text-[15px] leading-7">{v.description}</p>
          </section>

          <DsBreakdown v={v} />

          <section className="panel" aria-labelledby="d-repro">
            <h2 id="d-repro" className="panel-title">复现思路 · Reproduction</h2>
            {v.reproduction ? (
              <p className="measure whitespace-pre-wrap break-words px-4 py-4 font-mono text-sm leading-7 text-fg/90">{v.reproduction}</p>
            ) : (
              <p className="px-4 py-4 font-mono text-sm text-muted">提交者未提供。</p>
            )}
          </section>

          <section className="panel" aria-labelledby="d-vendor">
            <h2 id="d-vendor" className="panel-title">厂商 / 维护者回复 · Vendor Reply</h2>
            {v.vendorReply ? (
              <blockquote className="measure m-4 whitespace-pre-wrap break-words border-l-4 border-amber bg-amber/5 px-4 py-3 text-[15px] leading-7 text-fg/90">
                {v.vendorReply}
              </blockquote>
            ) : (
              <p className="px-4 py-4 font-mono text-sm text-muted">暂无回复（或无人理会）。</p>
            )}
          </section>

          <p className="measure border border-line bg-panel-2 px-4 py-3 text-xs leading-6 text-muted">
            本条目为公开信息，仅供娱乐。若有人拿其去做违法利用，后果由其本人及提交者承担，与本站及维护者无关。详见{" "}
            <Link href="/about#disclaimer" className="text-neon">免责声明</Link>。
          </p>
        </div>

        <aside aria-label="记录元数据">
          <section className="panel">
            <h2 className="panel-title">记录元数据 · Record</h2>
            <dl>
              <Meta k="LVE 编号"><span className="font-mono font-semibold text-neon">{v.id}</span></Meta>
              <Meta k="产品 / 框架">{v.product}</Meta>
              <Meta k="类型">{v.type}</Meta>
              <Meta k="弱智指数 DS">
                <div className="flex items-center gap-3">
                  <span className={`font-mono text-2xl font-black ${m.text}`}>{v.dumbnessScore}</span>
                  <span className="font-mono text-xs text-muted">/ 10 · {m.en}（{m.label}）</span>
                </div>
                <div className="mt-2"><DsMeter score={v.dumbnessScore} /></div>
              </Meta>
              {v.dsVector && (
                <Meta k="DS 向量">
                  <code className="break-all font-mono text-xs">{v.dsVector}</code>
                  <div className="mt-1 font-mono text-xs text-muted">S = {v.dsPoints} / {MAX_POINTS}{v.dsOverridden ? " · 人工调整" : ""}</div>
                </Meta>
              )}
              <Meta k="提交者">
                {v.example ? (
                  <span className="font-mono">{v.submitter}</span>
                ) : (
                  <ExternalLink href={`https://github.com/${encodeURIComponent(v.submitter)}`} className="font-mono text-neon">@{v.submitter}</ExternalLink>
                )}
              </Meta>
              <Meta k="创建时间"><time dateTime={v.createdAt} className="font-mono">{formatDate(v.createdAt)}</time></Meta>
              <Meta k="年份"><span className="font-mono">{v.year}</span></Meta>
              <Meta k="来源 Issue">
                {issue ? (
                  <ExternalLink href={issue} className="font-mono text-neon">在 GitHub 查看 Issue{v.issueNumber ? ` #${v.issueNumber}` : ""} ↗</ExternalLink>
                ) : (
                  <span className="text-muted">示例条目，无对应 Issue。<ExternalLink href={SUBMIT_URL} className="text-neon">去提交一个真的 ↗</ExternalLink></span>
                )}
              </Meta>
            </dl>
          </section>
        </aside>
      </div>

      <nav aria-label="上一条 / 下一条" className="mt-8 grid gap-3 font-mono text-sm sm:grid-cols-2">
        {prev ? (
          <Link href={`/vulns/${prev.id}`} className="panel block px-4 py-3 no-underline hover:border-neon">
            <span className="label-mono block">← 上一条</span>
            <span className="text-neon">{prev.id}</span> <span className="text-fg/80">{prev.title}</span>
          </Link>
        ) : <span />}
        {next ? (
          <Link href={`/vulns/${next.id}`} className="panel block px-4 py-3 text-right no-underline hover:border-neon">
            <span className="label-mono block">下一条 →</span>
            <span className="text-neon">{next.id}</span> <span className="text-fg/80">{next.title}</span>
          </Link>
        ) : <span />}
      </nav>
    </article>
  );
}
