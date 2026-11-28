/**
 * 根据 src/lib/scoring.ts 生成 .github/ISSUE_TEMPLATE/lve-submission.yml，
 * 保证 Issue 表单里的评分选项和网站 / 同步脚本使用同一份定义。
 * 用法：npx tsx scripts/gen-template.ts
 */
import fs from "node:fs";
import path from "node:path";
import { METRICS, optionText, DS_VERSION } from "../src/lib/scoring";
import { TYPE_EN, VULN_TYPES } from "../src/lib/types";

const q = (s: string) => JSON.stringify(s);

const metricBlocks = METRICS.map((m) => {
  const pts = m.levels.map((l) => `${l.code}=${l.points}`).join(" ");
  return `  - type: dropdown
    id: ${m.key.toLowerCase()}
    attributes:
      label: ${q(`${m.key} · ${m.name} / ${m.nameEn}`)}
      description: ${q(`${m.question} ${m.questionEn}（弱智分 / points: ${pts}）`)}
      options:
${m.levels.map((l) => `        - ${q(optionText(l))}`).join("\n")}
    validations:
      required: true`;
}).join("\n");

const yml = `# 本文件由 scripts/gen-template.ts 根据 src/lib/scoring.ts 生成，请改 scoring.ts 后重新生成。
name: 提交 LVE 条目 / Submit an LVE entry
description: 提交一个娱乐向的弱智洞：开源框架的默认口令、白盒审计出来“然并卵”的发现、厂商迷惑行为。 / Submit an entertainment-grade lame finding — default creds, pointless audit results, baffling vendor replies.
title: "[LVE] "
labels: ["lve"]
body:
  - type: markdown
    attributes:
      value: |
        ## 欢迎来到 LVE · 弱智洞收录中心
        这里收录的是**娱乐向**的弱智洞，例如：
        - 开源框架出厂自带的**默认口令**（admin/admin 之类）；
        - **白盒审计**得到、但安全人员一看就觉得没什么用的“漏洞”（要先是管理员才能提权、Self-XSS、只在 DEBUG 下生效……）；
        - “修复”只是把按钮藏起来、厂商迷惑回复、扫描器误报。

        提交前请先读 **提交规范** 和 **评分标准（LVE Dumbness Scoring System, DS v${DS_VERSION}）**：站点 \`/submit\` 与 \`/scoring\`。下面六个评分指标请如实选择，**DS 由公式自动算出**，维护者复核后可能调整。

        **请勿提交：** 真实可被利用的高危漏洞、任何利用代码 / PoC / payload、真实凭据与个人信息、未公开资产、闭源商业产品。真正的漏洞请走官方披露流程（CVE / CNVD / 项目安全公告）。

        **English:** LVE lists *entertainment-grade* lame findings — default passwords in open-source frameworks, white-box audit results that are real but worthless, baffling vendor replies. You may write in Chinese or English. Read the guide at \`/submit\` and the rubric at \`/scoring\`, pick the six metrics honestly (DS is computed for you), and never include exploit code or sensitive data. **Everything here is public**; a maintainer closing the issue as *Completed* lists it and assigns an ID.

        ⚠️ **本 Issue 的全部内容都会公开。** 维护者**关闭工单（Completed）**后，条目会自动分配 LVE 编号并上站。若有人拿公开内容去利用并造成后果，责任由利用者与提交者自行承担，与本站及维护者无关。
  - type: input
    id: product
    attributes:
      label: 产品 / 框架 · Product / framework
      description: 被吐槽的开源框架或公开项目，建议带上版本。
      placeholder: "例如：SomeOpenAdmin v1.2.3"
    validations:
      required: true
  - type: dropdown
    id: type
    attributes:
      label: 漏洞类型 · Type
      description: 选一个最贴切的。
      options:
${VULN_TYPES.map((t) => `        - ${q(`${t} / ${TYPE_EN[t]}`)}`).join("\n")}
      default: 0
    validations:
      required: true
${metricBlocks}
  - type: textarea
    id: description
    attributes:
      label: 描述 · Description
      description: 发生了什么？为什么弱智？只描述现象，不要贴利用代码，并说明你在上面六项里为什么这样选。
      placeholder: "例如：该框架初始化脚本创建了 admin 账号，密码同为 admin，README 还让用户“记得改”，所以 PB 选 P。"
    validations:
      required: true
  - type: textarea
    id: reproduction
    attributes:
      label: 复现思路 · Reproduction (optional / 可选)
      description: 用文字说明如何确认（版本、配置、文件位置）。**禁止包含 PoC / payload / 一键脚本。**
      placeholder: "例如：阅读 db/seed.sql 中 users 表的初始数据即可确认。"
    validations:
      required: false
  - type: textarea
    id: vendorReply
    attributes:
      label: 厂商 / 维护者回复 · Vendor reply (optional / 可选)
      description: 项目方的原话（仅限公开渠道的内容）。如果选了 VB 的 W / B / H，请贴出来。
      placeholder: "例如：这是 feature 不是 bug。"
    validations:
      required: false
  - type: checkboxes
    id: consent
    attributes:
      label: 声明与同意 · Declarations
      description: 必须全部勾选，否则不会被收录。
      options:
        - label: 我已阅读提交规范与评分标准，并如实选择了评分指标。 / I have read the submission guide and scoring rubric and chose the metrics honestly.
          required: true
        - label: 我确认这不是真实可被利用的高危漏洞，且本 Issue 不包含任何利用代码 / PoC / payload。 / This is not a real exploitable high-severity bug, and contains no exploit code, PoC or payload.
          required: true
        - label: 我确认本 Issue 不包含敏感数据（真实凭据、密钥、个人信息、内部地址、未公开资产），涉及的产品是开源或公开项目。 / This issue contains no sensitive data (real credentials, keys, personal data, internal addresses, unpublished assets) and concerns an open-source or public project.
          required: true
        - label: 我理解本 Issue 的全部内容都会被公开；如果有人拿公开内容去利用并造成后果，责任由利用者与我（提交者）自行承担，与 LVE 站点及维护者无关。 / I understand everything here will be public; if anyone abuses public content, responsibility lies with them and me, the submitter — not the LVE site or its maintainers.
          required: true
        - label: 我知晓只有维护者关闭工单（Completed）后才会被收录并分配 LVE 编号。 / I understand an entry is listed and given an LVE ID only after a maintainer closes the issue as Completed.
          required: true
`;

fs.writeFileSync(path.resolve(__dirname, "..", ".github", "ISSUE_TEMPLATE", "lve-submission.yml"), yml);
console.log("template written");
