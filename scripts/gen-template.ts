/**
 * 根据 src/lib/scoring.ts 生成 .github/ISSUE_TEMPLATE/lve-submission.yml，
 * 保证 Issue 表单里的评分选项和网站 / 同步脚本使用同一份定义。
 * 用法：npx tsx scripts/gen-template.ts
 */
import fs from "node:fs";
import path from "node:path";
import { METRICS, optionText } from "../src/lib/scoring";
import { TYPE_EN, VULN_TYPES } from "../src/lib/types";

const q = (s: string) => JSON.stringify(s);
export const UNSURE = "不确定 / Not sure";

const metricBlocks = METRICS.map((m) => {
  return `  - type: dropdown
    id: ${m.key.toLowerCase()}
    attributes:
      label: ${q(`${m.key} · ${m.name} / ${m.nameEn}`)}
      options:
        - ${q(UNSURE)}
${m.levels.map((l) => `        - ${q(optionText(l))}`).join("\n")}
      default: 0
    validations:
      required: false`;
}).join("\n");

const yml = `# 本文件由 scripts/gen-template.ts 根据 src/lib/scoring.ts 生成，请改 scoring.ts 后重新生成。
name: 提交 LVE 条目 / Submit an LVE entry
description: 看起来像漏洞、其实没危害？一分钟填完。 / Looks like a vuln but isn’t harmful? Takes a minute.
title: "[LVE] "
labels: ["lve"]
body:
  - type: markdown
    attributes:
      value: 看起来像漏洞、其实没有危害？填下面几项即可。勿提交真实高危漏洞、利用代码或敏感数据。 / Looks like a vuln but isn’t harmful? Fill in the fields below. No real high-severity bugs, exploit code, or sensitive data.
  - type: input
    id: product
    attributes:
      label: 影响产品 / Product
      placeholder: "Flask  v3.0.0（版本可选 / version optional）"
    validations:
      required: true
  - type: input
    id: affectedVersion
    attributes:
      label: 影响版本 / Version（可选 / optional）
      placeholder: "v3.0.0 / commit abc1234"
    validations:
      required: false
  - type: textarea
    id: location
    attributes:
      label: 漏洞位置 / Location
      placeholder: "docs/config.rst L114\\nhttps://github.com/org/repo/blob/<commit>/docs/config.rst#L114"
    validations:
      required: true
  - type: textarea
    id: summary
    attributes:
      label: 看起来像什么 / What it looks like
      placeholder: "文档示例里有一段很像真实密钥的字符串，扫描器经常报硬编码凭据。"
    validations:
      required: true
  - type: textarea
    id: whyHarmless
    attributes:
      label: 为何无害 / Why it's harmless
      placeholder: "- 只出现在文档示例里\\n- 运行时不会读取这个值"
    validations:
      required: true
  - type: dropdown
    id: type
    attributes:
      label: 漏洞类型 / Type（可选 / optional）
      options:
        - ${q(UNSURE)}
${VULN_TYPES.map((t) => `        - ${q(`${t} / ${TYPE_EN[t]}`)}`).join("\n")}
      default: 0
    validations:
      required: false
  - type: textarea
    id: vendorReply
    attributes:
      label: 厂商反馈 / Vendor reply（可选 / optional）
      placeholder: "项目方的公开原话 / Public wording from the project"
    validations:
      required: false
  - type: textarea
    id: references
    attributes:
      label: 参考链接 / References（可选 / optional）
      placeholder: "https://…"
    validations:
      required: false
  - type: markdown
    attributes:
      value: 下列评分均可留空（选“不确定”），由维护者打分。核心六项（PR/IM/EX/PB/VB/FP）齐全即按公式计算；触发方式与生命周期三项（TG/DT/LC）可选，缺省不计分。 / All DS metrics are optional — pick “Not sure” and a maintainer will score it. The six core metrics (PR/IM/EX/PB/VB/FP) are enough to compute DS; the trigger and lifecycle metrics (TG/DT/LC) are optional and count as zero if omitted.
${metricBlocks}
  - type: checkboxes
    id: consent
    attributes:
      label: 声明 / Declaration
      options:
        - label: 仅公开信息、无利用代码、责任自负 / Public info only, no exploit code, I take responsibility
          required: true
`;

fs.writeFileSync(path.resolve(__dirname, "..", ".github", "ISSUE_TEMPLATE", "lve-submission.yml"), yml);
console.log("template written");
