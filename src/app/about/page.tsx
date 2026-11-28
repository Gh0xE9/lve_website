import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "@/components/ExternalLink";
import { DISCLAIMER_ITEMS } from "@/lib/disclaimer";
import { REPO, REPO_URL, SITE_FULL_NAME, SUBMIT_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "关于 / 收录标准 / 免责声明",
  description: "LVE 的定位声明、收录标准与免责声明：娱乐向、公开、无利用代码，后果由使用者与提交者自负。",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="prose-lve">
      <p className="label-mono text-neon">ABOUT</p>
      <h1 className="mt-1 mb-6 font-mono text-3xl font-black text-fg">关于 LVE</h1>

      <section id="positioning" className="panel mb-8 scroll-mt-4" aria-labelledby="pos-h">
        <h2 id="pos-h" className="panel-title">定位声明</h2>
        <div className="measure px-4 py-4">
          <p>
            <strong>LVE（{SITE_FULL_NAME}）· 弱智洞收录中心</strong>，是 CVE 的反向幽默版：CVE 收录高质量漏洞，LVE 专门收录“弱智洞、垃圾洞、厂商迷惑行为”。
          </p>
          <p>
            收的是<strong>开源框架里的默认口令</strong>，以及<strong>白盒审计出来、安全人员一看就觉得没什么用</strong>的“漏洞”——比如要先是管理员才能提权的“越权”、只能打自己的 Self-XSS、修复方式只是把按钮藏起来。
            幽默在内容里；本站的界面认真、克制，像一个正经的漏洞库，只是它里面装的东西不那么正经。
          </p>
          <p>
            数据来自 GitHub Issues：用户用 Issue 模板提交，维护者关闭工单即收录，网站自动同步展示。源码与提交入口在{" "}
            <ExternalLink href={REPO_URL} className="font-mono">{REPO}</ExternalLink>。
          </p>
        </div>
      </section>

      <section id="criteria" className="panel mb-8 scroll-mt-4" aria-labelledby="crit-h">
        <h2 id="crit-h" className="panel-title">收录标准</h2>
        <div className="measure px-4 py-4">
          <p className="font-semibold text-fg">会收录：</p>
          <ol>
            <li>开源（或公开可审阅）框架 / 项目的<strong>出厂默认口令、弱口令</strong>。</li>
            <li>通过<strong>白盒代码审计</strong>发现、但实际价值极低的问题：需要已有管理员权限、只影响自己的 Self-XSS、仅在 DEBUG / 测试代码中的硬编码口令、版本号“泄露”等。</li>
            <li><strong>自欺欺人的修复</strong>：用前端隐藏、改文案、改成 feature 等方式“解决”问题。</li>
            <li><strong>厂商 / 维护者迷惑行为</strong>与回复；扫描器<strong>误报</strong>；其他足够弱智的存在。</li>
          </ol>
          <p className="mt-4 font-semibold text-fg">不会收录：</p>
          <ol>
            <li>真实可被利用的高危漏洞——请走官方披露流程。</li>
            <li>任何利用代码、PoC、payload、扫描 / 攻击工具、攻击步骤教程。</li>
            <li>真实凭据、密钥、个人信息、内部地址、未公开资产，或任何敏感数据。</li>
            <li>人身攻击、编造的指控，或与技术行为无关的内容。</li>
          </ol>
          <p className="mt-4 font-semibold text-fg">DS（Dumbness Score，弱智指数）：</p>
          <p>
            DS 由六项指标按固定公式计算，范围 1–10，越高越没价值。详见 <Link href="/scoring">评分标准</Link>；提交要求见 <Link href="/submit">提交规范</Link>。
          </p>
          <ul>
            <li><span className="font-mono text-ds-gray">1–3 轻度</span> · <span className="font-mono text-ds-yellow">4–6 中度</span> · <span className="font-mono text-ds-orange">7–8 重度</span> · <span className="font-mono text-ds-red">9–10 离谱</span></li>
          </ul>
          <p className="mt-4 font-semibold text-fg">编号规则：</p>
          <p>
            <code>LVE-YYYY-NNNN</code>，YYYY 为 Issue 创建年份，NNNN 按 Issue 创建顺序在当年内递增。编号只在维护者<strong>关闭工单（Completed）</strong>后分配，分配后永不变更。
          </p>
          <div className="mt-4 flex gap-3">
            <ExternalLink href={SUBMIT_URL} className="btn-primary">去提交 ↗</ExternalLink>
            <Link href="/submit" className="btn-ghost">提交规范</Link>
          </div>
        </div>
      </section>

      <section id="disclaimer" className="panel scroll-mt-4" aria-labelledby="disc-h">
        <h2 id="disc-h" className="panel-title text-amber!">免责声明 · Disclaimer</h2>
        <ol className="measure px-4 py-4 pl-10">
          {DISCLAIMER_ITEMS.map((d) => (
            <li key={d.title} className="mb-3">
              <strong>{d.title}。</strong>
              {d.body}
            </li>
          ))}
        </ol>
        <p className="measure border-t border-line px-4 py-3 text-xs text-muted">
          English summary: LVE is a parody, entertainment-only community project and is not affiliated with CVE, NVD or CNVD. Every accepted entry is public and contains no exploit code.
          If anyone abuses public information, the consequences rest with that person (and the submitter, where applicable) — not the site or its maintainers.
        </p>
      </section>
    </div>
  );
}
