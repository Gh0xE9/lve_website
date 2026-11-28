import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "@/components/ExternalLink";
import { DS_VERSION, METRICS } from "@/lib/scoring";
import { VULN_TYPES } from "@/lib/types";
import { REPO, SUBMIT_URL, TEMPLATE_FILE } from "@/lib/site";

export const metadata: Metadata = {
  title: "提交规范",
  description: "LVE 提交规范：必填字段、写作规则、允许的证据、拒收原因，以及如何按评分标准自评；维护者关闭工单后自动收录并分配编号。",
  alternates: { canonical: "/submit" },
};

const FIELDS: Array<[string, string, string]> = [
  ["标题", "必填", "格式：`[LVE] 产品：一句话说清弱智点`，不超过 120 字。例如 `[LVE] SomeOpenAdmin：出厂就是 admin/admin`。模板会自动加上 [LVE] 前缀。"],
  ["产品 / 框架 (product)", "必填", "被吐槽的开源或公开项目名，带上版本。闭源商业产品不收。"],
  ["漏洞类型 (type)", "必填", VULN_TYPES.join(" / ")],
  ["评分指标 PR / IM / EX / PB / VB / FP", "必填", "六个下拉，对应 DS 评分标准里的六项指标；DS 由公式自动计算，无需手填。"],
  ["描述 (description)", "必填", "发生了什么、为什么弱智，以及你为什么这样选评分指标。只描述现象。"],
  ["复现思路 (reproduction)", "可选", "用文字说明如何确认：版本、配置、文件位置。严禁 PoC / payload / 一键脚本。"],
  ["厂商 / 维护者回复 (vendorReply)", "可选", "项目方的公开原话。如果 VB 选了 W / B / H，请贴出来作为依据。"],
  ["声明与同意", "必填", "五项必须全部勾选：读过规范、非真实高危且无利用代码、无敏感数据且为公开项目、内容公开且后果自负、知晓关闭工单才收录。"],
];

const WRITING_RULES = [
  "只写现象和事实，不写攻击步骤。能用“阅读某文件的某一行”说明的，就不要写“怎么利用”。",
  "不得包含 PoC、payload、利用脚本、批量扫描方法，或任何可直接用于攻击的细节。",
  "不得包含真实凭据、密钥、令牌、个人信息、内部地址或未公开资产。示例口令只写项目官方文档里公开的默认值。",
  "只收开源或公开可审阅的项目；必须说明版本，方便核对。",
  "评分指标请如实选择，并在描述里写明依据。选项明显不符的会被要求修改或拒收。",
  "语气克制，吐槽对象是具体的技术行为，不是个人。不得人身攻击或编造指控。",
  "一个 Issue 只写一个条目；已经收录的重复内容会被标为 duplicate。",
  "一切内容都会公开；被他人拿去利用造成的后果，由利用者与提交者自行承担，与站点无关。",
];

const EVIDENCE_OK = [
  "高层次的文字描述：哪里、什么行为、为什么没价值。",
  "项目名称、版本号、提交哈希或发布页链接。",
  "配置上下文：是否默认配置、是否需要 DEBUG、监听地址等。",
  "公开文档、README、官方 Issue 的链接或原话引用。",
  "维护者的公开回复原文（用于 VB 指标）。",
];

const EVIDENCE_NO = [
  "任何可直接运行的利用代码、请求包、payload。",
  "截图或日志里带有真实凭据、IP、域名、个人信息的内容。",
  "来自私聊、邮件、内部渠道的未公开信息。",
  "对线上真实系统的测试结果（LVE 只看代码、配置与公开文档）。",
];

const REJECT = [
  ["真实高危", "确实存在可被远程、无需特殊条件利用的高危影响——请走 CVE / CNVD / 项目安全公告。"],
  ["含利用细节", "包含 PoC、payload、脚本或攻击步骤。"],
  ["含敏感数据", "包含真实凭据、个人信息、内部地址或未公开资产。"],
  ["非公开项目", "闭源商业产品，或者无法公开核对的项目。"],
  ["评分不实", "六项指标与描述明显不符，经沟通仍不修改。"],
  ["人身攻击 / 编造", "针对个人的攻击，或没有依据的指控。"],
  ["重复 / 无信息", "已收录的重复内容，或缺少版本与说明、无法核对。"],
  ["声明未勾选", "声明与同意没有全部勾选。"],
];

function Inline({ text }: { text: string }) {
  const parts = text.split(/`([^`]+)`/g);
  return <>{parts.map((p, i) => (i % 2 ? <code key={i}>{p}</code> : p))}</>;
}

export default function SubmitPage() {
  return (
    <div className="prose-lve">
      <p className="label-mono text-neon">SUBMISSION SPECIFICATION</p>
      <h1 className="mt-1 mb-2 font-mono text-3xl font-black text-fg">提交规范</h1>
      <p className="measure mb-6 text-fg/85">
        LVE 收的是<strong>娱乐向</strong>的弱智洞：比如开源框架的<strong>默认口令</strong>，或者白盒审计挖出来、安全人员一看就觉得“然并卵”的洞。
        不需要注册本站账号，只需要一个 GitHub 账号。提交前请读完本页，并按 <Link href="/scoring">评分标准</Link> 自评。
      </p>

      <div className="mb-8 flex flex-wrap gap-3">
        <ExternalLink href={SUBMIT_URL} className="btn-primary">在 GitHub 填写提交模板 ↗</ExternalLink>
        <Link href="/scoring" className="btn-ghost">评分标准 (DS v{DS_VERSION})</Link>
        <Link href="/about#criteria" className="btn-ghost">收录标准</Link>
      </div>

      <section className="panel mb-8" aria-labelledby="steps">
        <h2 id="steps" className="panel-title">流程</h2>
        <ol className="measure mb-0! space-y-3 px-4 py-4 pl-10 text-[15px]">
          <li>点击上面的按钮，跳转到 <code>{REPO}</code> 的 Issue 表单（<code>{TEMPLATE_FILE}</code>），按字段填写、选好六个评分指标并勾选声明。</li>
          <li>提交后 Issue 自动带上 <code>lve</code> 标签。维护者会按本规范审核，核对评分指标是否如实，可能会在评论里与你沟通。</li>
          <li>审核通过后，维护者<strong>关闭这个 Issue（以 Completed 关闭）</strong>——这就是“收录”。GitHub Actions 会立即同步数据，计算 DS 并分配编号 <code>LVE-YYYY-NNNN</code>，Vercel 自动重新部署，几分钟后条目即上线。</li>
          <li>如果以 “Not planned” 关闭，或带有 <code>rejected</code> / <code>invalid</code> / <code>duplicate</code> 标签，则不收录。</li>
        </ol>
      </section>

      <section className="panel mb-8" aria-labelledby="fields">
        <h2 id="fields" className="panel-title">必填字段 · Required Fields</h2>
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
                  <td className="px-4 py-3 text-fg/90"><Inline text={d} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel mb-8" aria-labelledby="selfscore">
        <h2 id="selfscore" className="panel-title">如何自评 · Self-assessment</h2>
        <div className="px-4 py-4">
          <p className="measure">
            六个指标各问一个可核对的问题。<Link href="/scoring">完整等级与分值见评分标准</Link>，这里是速查：
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line font-mono text-[11px] uppercase tracking-widest text-muted">
                  <th scope="col" className="w-14 px-3 py-2 font-medium">指标</th>
                  <th scope="col" className="px-3 py-2 font-medium">要回答的问题</th>
                  <th scope="col" className="px-3 py-2 font-medium">等级（弱智分）</th>
                </tr>
              </thead>
              <tbody>
                {METRICS.map((m) => (
                  <tr key={m.key} className="border-b border-line/70 align-top last:border-b-0">
                    <th scope="row" className="px-3 py-3 text-left font-mono text-xs font-bold text-neon">{m.key}</th>
                    <td className="px-3 py-3 text-fg/90">{m.question}</td>
                    <td className="px-3 py-3 font-mono text-xs leading-6 text-muted">
                      {m.levels.map((l) => `${l.code}=${l.points}`).join("  ")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="measure mt-3 text-sm text-muted">
            总分 S = 六项之和，DS = min(10, 1 + ⌊S/2⌋)。想知道自己的洞会得几分？在 <Link href="/scoring#examples">评分示例</Link> 里找最像的一条对照。
          </p>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 mb-8" aria-label="写作规则与证据">
        <div className="panel">
          <h2 className="panel-title">写作规则 · Writing Rules</h2>
          <ol className="measure mb-0! px-4 py-4 pl-9">
            {WRITING_RULES.map((r) => (<li key={r}>{r}</li>))}
          </ol>
        </div>
        <div className="space-y-4">
          <div className="panel">
            <h2 className="panel-title text-neon!">✔ 允许的证据</h2>
            <ul className="measure mb-0! px-4 py-4 pl-9">
              {EVIDENCE_OK.map((r) => (<li key={r}>{r}</li>))}
            </ul>
          </div>
          <div className="panel">
            <h2 className="panel-title text-ds-red!">✘ 不允许的证据</h2>
            <ul className="measure mb-0! px-4 py-4 pl-9">
              {EVIDENCE_NO.map((r) => (<li key={r}>{r}</li>))}
            </ul>
          </div>
        </div>
      </section>

      <section className="panel mb-8" aria-labelledby="reject">
        <h2 id="reject" className="panel-title">拒收原因 · Rejection Reasons</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[30rem] border-collapse text-left text-sm">
            <tbody>
              {REJECT.map(([k, d]) => (
                <tr key={k} className="border-b border-line/70 align-top last:border-b-0">
                  <th scope="row" className="w-40 px-4 py-3 text-left font-mono text-xs font-semibold text-ds-red">{k}</th>
                  <td className="px-4 py-3 text-fg/90">{d}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="measure border-t border-line px-4 py-3 text-sm text-muted">
          被拒收的 Issue 会以 “Not planned” 关闭或打上 <code>rejected</code> 标签，并在评论里说明原因；修改后可以重新提交。
        </p>
      </section>

      <p className="measure mt-8 border border-amber/50 bg-amber/10 px-4 py-3 text-sm text-amber">
        提交即表示你同意：所有内容将被<strong>公开</strong>；如果有人拿公开内容去实施利用并造成后果，责任在利用者与提交者，与本站无关。详见 <Link href="/about#disclaimer" className="text-amber!">免责声明</Link>。
      </p>
    </div>
  );
}
