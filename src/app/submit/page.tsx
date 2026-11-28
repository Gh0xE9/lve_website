import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "@/components/ExternalLink";
import { VULN_TYPES } from "@/lib/types";
import { REPO, SUBMIT_URL, TEMPLATE_FILE } from "@/lib/site";

export const metadata: Metadata = {
  title: "提交指南",
  description: "如何向 LVE 提交一个弱智洞：填写 GitHub Issue 模板，维护者关闭工单后自动收录并分配编号。",
  alternates: { canonical: "/submit" },
};

const FIELDS: Array<[string, string, string]> = [
  ["标题", "必填", "一句话说清楚弱智点，如“出厂就是 admin/admin”。模板会自动加上 [LVE] 前缀。"],
  ["产品 / 框架 (product)", "必填", "被吐槽的开源框架 / 产品名与版本。"],
  ["漏洞类型 (type)", "必填", VULN_TYPES.join(" / ")],
  ["弱智指数 DS (dumbnessScore)", "必填", "1–10。1-3 轻度（灰）、4-6 中度（黄）、7-8 重度（橙）、9-10 离谱（红）。"],
  ["描述 (description)", "必填", "发生了什么、为什么弱智。只描述现象，不贴利用代码。"],
  ["复现思路 (reproduction)", "可选", "用文字说明如何确认（如“阅读 db/seed.sql”）。严禁 PoC / payload / 一键脚本。"],
  ["厂商 / 维护者回复 (vendorReply)", "可选", "项目方的原话（请勿包含私聊或非公开内容）。"],
  ["声明与同意", "必填", "全部勾选才会被收录：非真实高危、无利用代码、无敏感数据、内容将公开且后果自负。"],
];

export default function SubmitPage() {
  return (
    <div className="prose-lve">
      <p className="label-mono text-neon">SUBMISSION GUIDE</p>
      <h1 className="mt-1 mb-2 font-mono text-3xl font-black text-fg">提交指南</h1>
      <p className="measure mb-6 text-fg/85">
        LVE 收的是<strong>娱乐向</strong>的弱智洞：比如开源框架的<strong>默认口令</strong>，或者白盒审计挖出来、安全人员一看就觉得“然并卵”的洞。
        不需要注册本站账号，只需要一个 GitHub 账号。
      </p>

      <div className="mb-8 flex flex-wrap gap-3">
        <ExternalLink href={SUBMIT_URL} className="btn-primary">在 GitHub 填写提交模板 ↗</ExternalLink>
        <Link href="/about#criteria" className="btn-ghost">先看收录标准</Link>
      </div>

      <section className="panel mb-8" aria-labelledby="steps">
        <h2 id="steps" className="panel-title">流程</h2>
        <ol className="mb-0! space-y-3 px-4 py-4 pl-10 text-[15px]">
          <li>点击上面的按钮，跳转到 <code>{REPO}</code> 的 Issue 表单（<code>{TEMPLATE_FILE}</code>），按字段填写并勾选声明。</li>
          <li>提交后 Issue 自动带上 <code>lve</code> 标签。维护者会审核是否符合<Link href="/about#criteria">收录标准</Link>，可能会在评论里与你沟通。</li>
          <li>审核通过后，维护者<strong>关闭这个 Issue（以 Completed 关闭）</strong>——这就是“收录”。GitHub Actions 会立即同步数据并分配编号 <code>LVE-YYYY-NNNN</code>（按 Issue 创建顺序），Vercel 自动重新部署，几分钟后条目即上线。</li>
          <li>如果以 “Not planned” 关闭，或带有 <code>rejected</code> / <code>invalid</code> / <code>duplicate</code> 标签，则不收录。</li>
        </ol>
      </section>

      <section className="panel mb-8" aria-labelledby="fields">
        <h2 id="fields" className="panel-title">Issue 模板字段</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line font-mono text-[11px] uppercase tracking-widest text-muted">
                <th scope="col" className="px-4 py-2 font-medium">字段</th>
                <th scope="col" className="w-16 px-4 py-2 font-medium">必填</th>
                <th scope="col" className="px-4 py-2 font-medium">说明</th>
              </tr>
            </thead>
            <tbody>
              {FIELDS.map(([k, req, d]) => (
                <tr key={k} className="border-b border-line/70 align-top last:border-b-0">
                  <th scope="row" className="px-4 py-3 text-left font-mono text-xs font-semibold text-neon">{k}</th>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-muted">{req}</td>
                  <td className="px-4 py-3 text-fg/90">{d}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2" aria-label="可以与不可以提交的内容">
        <div className="panel">
          <h2 className="panel-title text-neon!">✔ 欢迎提交</h2>
          <ul className="mb-0! px-4 py-4 pl-9">
            <li>开源框架出厂默认口令（admin/admin、root/项目名123456…）。</li>
            <li>白盒审计得到的“低价值发现”：硬编码在测试里的口令、要先是管理员才能触发的“提权”、Self-XSS、只在 DEBUG 下生效的后门。</li>
            <li>“修复”就是把按钮藏起来、改个文案、把问题改成 feature 的厂商迷惑行为。</li>
            <li>扫描器误报、离谱的风险评级。</li>
          </ul>
        </div>
        <div className="panel">
          <h2 className="panel-title text-ds-red!">✘ 请勿提交</h2>
          <ul className="mb-0! px-4 py-4 pl-9">
            <li>真实可被利用的高危漏洞（请走官方披露流程）。</li>
            <li>任何利用代码、PoC、payload、批量脚本、攻击步骤教程。</li>
            <li>真实的账号口令、密钥、个人信息、内部地址、未公开资产。</li>
            <li>针对个人的人身攻击，或编造的指控。</li>
          </ul>
        </div>
      </section>

      <p className="measure mt-8 border border-amber/50 bg-amber/10 px-4 py-3 text-sm text-amber">
        提交即表示你同意：所有内容将被<strong>公开</strong>；如果有人拿公开内容去实施利用并造成后果，责任在利用者与提交者，与本站无关。详见 <Link href="/about#disclaimer" className="text-amber!">免责声明</Link>。
      </p>
    </div>
  );
}
