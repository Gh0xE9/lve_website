import type { Metadata } from "next";
import Link from "next/link";
import { DsBadge } from "@/components/DsBadge";
import { ExternalLink } from "@/components/ExternalLink";
import {
  DS_TABLE,
  DS_VERSION,
  MAX_POINTS,
  METRICS,
  METRIC_KEYS,
  WORKED_EXAMPLES,
  computeDs,
  findLevel,
  formatVector,
} from "@/lib/scoring";
import { SUBMIT_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "评分标准",
  description: `LVE Dumbness Scoring System（DS v${DS_VERSION}）：六项指标、等级与分值、总分到 DS 1–10 的公式、DS 向量字符串与评分示例。`,
  alternates: { canonical: "/scoring" },
};

const TOC = [
  ["overview", "概述"],
  ["formula", "计算公式"],
  ["metrics", "六项指标"],
  ["vector", "DS 向量"],
  ["examples", "评分示例"],
  ["override", "人工复核"],
] as const;

export default function ScoringPage() {
  const sample = WORKED_EXAMPLES[1].metrics;

  return (
    <div className="prose-lve">
      <p className="label-mono text-neon">LVE DUMBNESS SCORING SYSTEM · DS v{DS_VERSION}</p>
      <h1 className="mt-1 mb-2 font-mono text-3xl font-black text-fg">评分标准</h1>
      <p className="measure mb-5 text-fg/85">
        CVSS 衡量一个漏洞<strong>有多危险</strong>，DS 衡量一个“漏洞”<strong>有多没价值</strong>。它是 CVSS 的反向戏仿，但规则同样严格：
        六项指标、离散等级、固定分值、一条公式，最终得到 <strong>1–10</strong> 的 DS，<strong>越高越弱智</strong>。
        提交者可以据此看清自己的洞究竟是哪里没有价值。
      </p>

      <nav aria-label="本页目录" className="mb-8 flex flex-wrap gap-2 font-mono text-xs">
        {TOC.map(([id, t]) => (
          <a key={id} href={`#${id}`} className="border border-line-2 bg-panel px-3 py-1.5 text-fg no-underline hover:border-neon hover:text-neon">{t}</a>
        ))}
      </nav>

      <section id="overview" className="panel mb-8 scroll-mt-4" aria-labelledby="ov-h">
        <h2 id="ov-h" className="panel-title">概述</h2>
        <div className="measure px-4 py-4">
          <ul>
            <li><strong>方向相反：</strong>CVSS 分越高越危险；DS 越高，说明这个洞在现实里越没有价值、越不值得被收进真正的漏洞库。</li>
            <li><strong>只看事实：</strong>六项指标都是可核对的客观问题（需要什么权限？默认配置下能触发吗？本来是不是公开的？），而不是“我觉得有多蠢”。</li>
            <li><strong>娱乐性质：</strong>DS 不是官方评级，不能用于合规或风险评估，也不代表对任何项目或个人的评价。</li>
            <li><strong>提交时自动计算：</strong>在 Issue 表单里如实选六个下拉，DS 由公式自动算出；维护者复核时可能调整。</li>
          </ul>
        </div>
      </section>

      <section id="formula" className="panel mb-8 scroll-mt-4" aria-labelledby="fm-h">
        <h2 id="fm-h" className="panel-title">计算公式</h2>
        <div className="px-4 py-4">
          <p className="measure">
            每项指标按所选等级得到“弱智分”，六项相加得到总分 <code>S</code>（0–{MAX_POINTS}），再映射为 DS：
          </p>
          <p className="my-3 border border-line-2 bg-panel-2 px-4 py-3 font-mono text-sm text-fg">
            S = PR + IM + EX + PB + VB + FP<br />
            DS = min( 10, 1 + ⌊ S / 2 ⌋ )
          </p>
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
              <caption className="sr-only">总分到 DS 的对照表</caption>
              <thead>
                <tr className="border-b border-line font-mono text-[11px] uppercase tracking-widest text-muted">
                  <th scope="col" className="px-3 py-2 font-medium">总分 S</th>
                  {DS_TABLE.map((r) => (
                    <th key={r.ds} scope="col" className="px-3 py-2 font-mono font-medium normal-case tracking-normal text-fg">
                      {r.to === null ? `≥${r.from}` : `${r.from}–${r.to}`}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row" className="px-3 py-3 text-left font-mono text-xs text-muted">DS</th>
                  {DS_TABLE.map((r) => (
                    <td key={r.ds} className="px-3 py-3"><DsBadge score={r.ds} showLabel={false} /></td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <ul className="mt-4">
            <li><span className="font-mono text-ds-gray">DS 1–3 轻度 MILD</span>：有点弱智，但还能理解。</li>
            <li><span className="font-mono text-ds-yellow">DS 4–6 中度 MODERATE</span>：让人皱眉，需要认真解释。</li>
            <li><span className="font-mono text-ds-orange">DS 7–8 重度 SEVERE</span>：多项指标同时扣分，已经很难称之为洞。</li>
            <li><span className="font-mono text-ds-red">DS 9–10 离谱 ABSURD</span>：基本拿满分，已经是行为艺术。</li>
          </ul>
        </div>
      </section>

      <section id="metrics" className="mb-8 scroll-mt-4" aria-labelledby="mt-h">
        <h2 id="mt-h" className="mb-3 font-mono text-xl font-bold text-fg">六项指标</h2>
        <div className="space-y-6">
          {METRICS.map((m) => (
            <section key={m.key} className="panel" aria-labelledby={`m-${m.key}`}>
              <h3 id={`m-${m.key}`} className="panel-title">
                <span><span className="mr-2 text-neon">{m.key}</span>{m.name} · {m.en}</span>
                <span className="normal-case tracking-normal">最高 {Math.max(...m.levels.map((l) => l.points))} 分</span>
              </h3>
              <p className="measure px-4 pt-3 text-sm text-fg/85">{m.question}</p>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
                  <caption className="sr-only">{m.name}的等级与分值</caption>
                  <thead>
                    <tr className="border-b border-line font-mono text-[11px] uppercase tracking-widest text-muted">
                      <th scope="col" className="w-14 px-4 py-2 font-medium">代码</th>
                      <th scope="col" className="w-64 px-4 py-2 font-medium">等级</th>
                      <th scope="col" className="w-16 px-4 py-2 font-medium">分值</th>
                      <th scope="col" className="px-4 py-2 font-medium">含义</th>
                    </tr>
                  </thead>
                  <tbody>
                    {m.levels.map((l) => (
                      <tr key={l.code} className="border-b border-line/70 align-top last:border-b-0">
                        <td className="px-4 py-3 font-mono font-bold text-neon">{m.key}:{l.code}</td>
                        <td className="px-4 py-3 font-medium text-fg">{l.label}</td>
                        <td className="px-4 py-3 font-mono tabular-nums text-fg">+{l.points}</td>
                        <td className="px-4 py-3 leading-6 text-muted">{l.why}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </div>
        <p className="measure mt-4 text-sm text-muted">
          选项拿不准时，选<strong>更接近现实</strong>的那一项，并在描述里说明理由。选项里没有的情况，请在描述中解释，由维护者复核。
        </p>
      </section>

      <section id="vector" className="panel mb-8 scroll-mt-4" aria-labelledby="vc-h">
        <h2 id="vc-h" className="panel-title">DS 向量 · Vector String</h2>
        <div className="px-4 py-4">
          <p className="measure">
            和 CVSS 向量一样，每条记录都带一条紧凑的 DS 向量，记录六项指标各选了哪一级。格式为 <code>DS:版本/指标:等级/…</code>：
          </p>
          <p className="my-3 break-all border border-line-2 bg-panel-2 px-4 py-3 font-mono text-sm text-fg">
            {formatVector(sample)}
          </p>
          <ul className="measure">
            {METRIC_KEYS.map((k) => {
              const lv = findLevel(k, sample[k])!;
              return (
                <li key={k}>
                  <code>{k}:{lv.code}</code> — {METRICS.find((m) => m.key === k)!.name}：{lv.label}（+{lv.points}）
                </li>
              );
            })}
          </ul>
          <p className="measure mt-3">
            该向量对应 S = {computeDs(sample).points}，DS = {computeDs(sample).ds}。向量只记录指标，不含最终分数；
            即使维护者人工调整了 DS，向量也保持原样，详情页会标注“人工调整”。
          </p>
        </div>
      </section>

      <section id="examples" className="mb-8 scroll-mt-4" aria-labelledby="ex-h">
        <h2 id="ex-h" className="mb-3 font-mono text-xl font-bold text-fg">评分示例</h2>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {WORKED_EXAMPLES.map((ex) => {
            const r = computeDs(ex.metrics);
            return (
              <article key={ex.title} className="panel min-w-0">
                <h3 className="panel-title normal-case! tracking-normal!">
                  <span className="text-fg">{ex.title}</span>
                  <DsBadge score={r.ds} />
                </h3>
                <p className="measure px-4 pt-3 text-sm leading-6 text-muted">{ex.note}</p>
                <div className="overflow-x-auto">
                  <table className="mt-2 w-full min-w-[26rem] border-collapse text-left text-sm">
                    <caption className="sr-only">{ex.title} 的逐项得分</caption>
                    <tbody>
                      {METRICS.map((m) => {
                        const lv = findLevel(m.key, ex.metrics[m.key])!;
                        return (
                          <tr key={m.key} className="border-t border-line/70">
                            <th scope="row" className="w-14 px-4 py-2 text-left font-mono text-xs font-bold text-neon">{m.key}:{lv.code}</th>
                            <td className="px-2 py-2 text-fg/90">{lv.label}</td>
                            <td className="w-14 px-4 py-2 text-right font-mono tabular-nums text-fg">+{lv.points}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <p className="border-t border-line px-4 py-3 font-mono text-xs text-muted">
                  <span className="break-all text-fg">{formatVector(ex.metrics)}</span>
                  <br />
                  S = {r.points} → DS = {r.ds}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      <section id="override" className="panel mb-8 scroll-mt-4" aria-labelledby="ov2-h">
        <h2 id="ov2-h" className="panel-title">人工复核</h2>
        <div className="measure px-4 py-4">
          <ul>
            <li>维护者会核对每一项指标是否如实。选项明显不符的，会在 Issue 里要求修改，或直接拒收。</li>
            <li>必要时维护者可以给 Issue 打上 <code>ds:N</code> 标签（N 为 1–10，例如 <code>ds:7</code>）来覆盖最终 DS；也可以编辑 Issue 里的指标。覆盖后详情页会标注“人工调整”，向量保持不变。</li>
            <li>想提出异议？直接在自己的 Issue 下留言说明理由。</li>
          </ul>
          <div className="mt-4 flex flex-wrap gap-3">
            <ExternalLink href={SUBMIT_URL} className="btn-primary">按此标准提交 ↗</ExternalLink>
            <Link href="/submit" className="btn-ghost">提交规范</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
