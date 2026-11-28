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
      description: ${q(`${m.question} ${m.questionEn}（${pts}）`)}
      options:
${m.levels.map((l) => `        - ${q(optionText(l))}`).join("\n")}
    validations:
      required: true`;
}).join("\n");

const yml = `# 本文件由 scripts/gen-template.ts 根据 src/lib/scoring.ts 生成，请改 scoring.ts 后重新生成。
name: 提交 LVE 条目 / Submit an LVE entry
description: 提交一条“看起来像漏洞、实际没有危害”的娱乐向发现。 / Submit an entertainment-grade finding that looks like a vulnerability but is not harmful in practice.
title: "[LVE] "
labels: ["lve"]
body:
  - type: markdown
    attributes:
      value: |
        LVE 收录开源 / 公开项目里**看起来像漏洞、实际上没有危害**的发现（默认口令示例、文档中的密钥、只在开发环境出现的调试开关、扫描器误报等）。

        标题请写平实的描述，例如 \`Flask 文档示例中的硬编码 SECRET_KEY\`，不要写段子。提交前请阅读站点 \`/submit\` 与 \`/scoring\`（DS v${DS_VERSION}）。六个评分指标请如实选择，DS 由公式计算。

        **请勿提交：** 真实可利用的高危漏洞、利用代码 / PoC / payload、真实凭据与个人信息、未公开或闭源商业产品。真正的漏洞请走 CVE / CNVD / 项目安全公告。

        **English:** LVE lists findings that *look like* vulnerabilities but are not harmful in practice. Use a plain descriptive title. Read \`/submit\` and \`/scoring\`. Never include exploit code or sensitive data. A maintainer closing the issue as *Completed* lists it and assigns an ID.

        ⚠️ 本 Issue 的全部内容都会公开。维护者关闭工单（Completed）后分配 LVE 编号并上站。若有人拿公开内容去利用并造成后果，责任由利用者与提交者自行承担，与本站及维护者无关。 / Everything in this issue is public; abuse of public content is the submitter’s and the abuser’s responsibility, not the site’s.
  - type: input
    id: product
    attributes:
      label: 影响产品 / Product
      description: 开源或公开项目的名称。 / Name of the open-source or public project.
      placeholder: "Flask"
    validations:
      required: true
  - type: input
    id: affectedVersion
    attributes:
      label: 影响版本 / Affected version
      description: 版本号、标签或 commit，能写就写。 / Version, tag, or commit if you have it.
      placeholder: "v3.0.0 / commit abc1234"
    validations:
      required: false
  - type: dropdown
    id: type
    attributes:
      label: 漏洞类型 / Type
      options:
${VULN_TYPES.map((t) => `        - ${q(`${t} / ${TYPE_EN[t]}`)}`).join("\n")}
      default: 0
    validations:
      required: true
  - type: textarea
    id: location
    attributes:
      label: 漏洞位置 / Location
      description: 文件路径、行号，以及指向具体提交的源码链接。不要写利用步骤。 / File, line numbers, and a permalink to a specific commit. No exploit steps.
      placeholder: "docs/config.rst L114-L124\\nhttps://github.com/org/repo/blob/<commit>/docs/config.rst#L114-L124"
    validations:
      required: true
  - type: textarea
    id: summary
    attributes:
      label: 漏洞概述 / Summary
      description: 看起来像什么问题。只写现象和事实，不写玩笑，不写攻击步骤。 / What this looks like. Facts only — no jokes, no attack steps.
      placeholder: "官方文档的示例配置里出现了一段看起来像真实密钥的字符串，扫描器常把它报成硬编码凭据。"
    validations:
      required: true
  - type: textarea
    id: whyHarmless
    attributes:
      label: 为何不构成危害 / Why it's not a real vulnerability
      description: 分条说明为什么这不是可被实际利用的漏洞。一行一条。 / One reason per line.
      placeholder: "- 该字符串只出现在文档示例中。\\n- 运行时代码不会读取这个示例值。"
    validations:
      required: true
  - type: textarea
    id: vendorReply
    attributes:
      label: 厂商反馈 / Vendor reply
      description: 可选。项目方的公开原话。若 VB 选了 W / B / H，请贴出来。 / Optional. Public wording from the project. Quote it if VB is W / B / H.
    validations:
      required: false
  - type: textarea
    id: references
    attributes:
      label: 参考链接 / References
      description: 可选。文档、Issue、提交页等公开链接，每行一条。 / Optional. Public links, one per line.
    validations:
      required: false
${metricBlocks}
  - type: checkboxes
    id: consent
    attributes:
      label: 声明与同意 / Declarations
      description: 必须全部勾选，否则不会被收录。 / All items are required or the entry will not be listed.
      options:
        - label: 我已阅读提交规范与评分标准，并如实选择了评分指标。 / I have read the guide and scoring rubric and chose the metrics honestly.
          required: true
        - label: 这不是真实可利用的高危漏洞，且不含利用代码 / PoC / payload。 / This is not a real exploitable high-severity bug, and contains no exploit code, PoC or payload.
          required: true
        - label: 不含敏感数据（真实凭据、密钥、个人信息、内部地址、未公开资产），且涉及的是开源或公开项目。 / No sensitive data, and the project is open-source or public.
          required: true
        - label: 我理解全部内容都会公开；若有人拿去利用并造成后果，责任由利用者和我（提交者）承担，与 LVE 及维护者无关。 / I understand everything here is public; abuse is the abuser’s and my responsibility, not LVE’s.
          required: true
        - label: 我知晓只有维护者关闭工单（Completed）后才会被收录并分配 LVE 编号。 / Listed and given an LVE ID only after a maintainer closes the issue as Completed.
          required: true
`;

fs.writeFileSync(path.resolve(__dirname, "..", ".github", "ISSUE_TEMPLATE", "lve-submission.yml"), yml);
console.log("template written");
