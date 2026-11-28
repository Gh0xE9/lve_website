/** 同步逻辑自测：npm test */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { buildVulns, parseForm, allConsentsChecked, type GhIssue } from "./lib/sync-core";
import {
  DS_TABLE,
  MAX_POINTS,
  METRICS,
  METRIC_KEYS,
  computeDs,
  formatVector,
  isDsMetrics,
  optionText,
  parseOptionCode,
  parseVector,
  pointsToDs,
  WORKED_EXAMPLES,
} from "../src/lib/scoring";
import { VULN_TYPES, type Vulnerability } from "../src/lib/types";

const issues = JSON.parse(
  fs.readFileSync(path.join(__dirname, "fixtures", "issues.sample.json"), "utf8"),
) as GhIssue[];

// 1) 首次同步：站内审计条目全部保留；新 Issue 按创建时间编号，且不得复用审计编号
const seed = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "vulns.json"), "utf8")) as Vulnerability[];
assert.equal(seed.length, 18);
assert.ok(seed.every((v) => v.source === "audit" && v.example === false && v.issueUrl === null && v.issueNumber === null && !!v.sourceUrl && !!v.en?.title && !!v.en?.description));
assert.deepEqual(seed.map((v) => v.id), Array.from({ length: 18 }, (_, i) => `LVE-2026-${String(i + 1).padStart(4, "0")}`));

const empty = buildVulns([], seed);
assert.equal(empty.vulns.length, 18);
assert.deepEqual(empty.vulns.map((v) => v.id), seed.map((v) => v.id));

const first = buildVulns(issues, seed);
const auditKept = first.vulns.filter((v) => v.source === "audit");
assert.equal(auditKept.length, 18);
for (const v of seed) {
  const kept = auditKept.find((x) => x.id === v.id);
  assert.ok(kept, `审计条目 ${v.id} 被同步丢弃`);
  assert.equal(kept.sourceUrl, v.sourceUrl);
}
const issued = first.vulns.filter((v) => v.issueNumber !== null);
const ids = issued.map((v) => `${v.id}#${v.issueNumber}`);
assert.deepEqual(ids, [
  "LVE-2025-0001#1",
  "LVE-2025-0002#2",
  "LVE-2025-0003#3",
  "LVE-2026-0019#5", // 0001–0018 已由审计条目占用
]);
assert.ok(first.vulns.every((v) => !v.example));
assert.ok(issued.every((v) => v.source === "issue" && v.sourceUrl === null && typeof v.issueUrl === "string"));
assert.equal(first.vulns.find((v) => v.issueNumber === 5)?.type, "其他");
assert.equal(first.vulns.find((v) => v.issueNumber === 1)?.vendorReply, "已经看不到按钮了，问题解决。");
assert.equal(first.vulns.find((v) => v.issueNumber === 3)?.reproduction, null);
assert.equal(first.vulns.find((v) => v.issueNumber === 3)?.title, "虚构框架 A 的 admin/admin");
assert.equal(first.vulns.find((v) => v.issueNumber === 2)?.dumbnessScore, 9);
assert.ok(first.vulns.every((v) => (VULN_TYPES as readonly string[]).includes(v.type)));
assert.ok(first.vulns.every((v) => v.dumbnessScore >= 1 && v.dumbnessScore <= 10));
const skippedNums = first.skipped.map((s) => s.number).sort((a, b) => a - b);
assert.deepEqual(skippedNums, [4, 6, 7, 8, 9, 11, 12, 13]); // 开放中 / not planned / 未勾选 / 拒收标签 / DS 越界 / PR / 指标无效 / 指标缺项

// 2) 幂等：用上次结果再同步一次，输出完全一致
const second = buildVulns(issues, first.vulns);
assert.deepEqual(second.vulns, first.vulns);

// 3) 稳定：较早创建、较晚才被关闭的 Issue 不会抢占已发出的编号
const late: GhIssue = {
  ...issues.find((i) => i.number === 1)!,
  number: 0,
  created_at: "2025-01-01T00:00:00Z",
  html_url: "https://github.com/example/lve-fixture/issues/0",
};
const third = buildVulns([...issues, late], first.vulns);
assert.equal(third.vulns.find((v) => v.issueNumber === 0)?.id, "LVE-2025-0004");
for (const v of first.vulns.filter((x) => x.issueNumber !== null)) {
  assert.equal(third.vulns.find((x) => x.issueNumber === v.issueNumber)?.id, v.id);
}
for (const v of first.vulns.filter((x) => x.source === "audit")) {
  assert.equal(third.vulns.find((x) => x.id === v.id)?.source, "audit");
}

// 4) 重新打开后不再收录，但审计条目仍在
const reopened = issues.map((i) => (i.number === 2 ? { ...i, state: "open" as const } : i));
const afterReopen = buildVulns(reopened, first.vulns);
assert.ok(!afterReopen.vulns.some((v) => v.issueNumber === 2));
assert.equal(afterReopen.vulns.filter((v) => v.source === "audit").length, 18);

// 5) 解析细节
assert.equal(parseForm("### 产品 / 框架 (Product)\n\nFoo\n\n### 描述 (Description)\n\nBar").product, "Foo");
assert.equal(allConsentsChecked("- [x] a\n- [X] b"), true);
assert.equal(allConsentsChecked("- [x] a\n- [ ] b"), false);
assert.equal(allConsentsChecked(undefined), false);

// 6) 评分：公式、向量、覆盖、旧格式回退
assert.equal(pointsToDs(0), 1);
assert.equal(pointsToDs(1), 1);
assert.equal(pointsToDs(2), 2);
assert.equal(pointsToDs(17), 9);
assert.equal(pointsToDs(18), 10);
assert.equal(pointsToDs(999), 10);
assert.equal(MAX_POINTS, 27);
assert.equal(DS_TABLE.length, 10);
assert.ok(DS_TABLE.every((r, i) => r.ds === i + 1 && r.from === i * 2));
const byIssue = (n: number) => first.vulns.find((v) => v.issueNumber === n)!;
assert.equal(byIssue(1).dsVector, "DS:1.0/PR:U/IM:M/EX:D/PB:N/VB:H/FP:R");
assert.equal(byIssue(1).dsPoints, 5);
assert.equal(byIssue(1).dumbnessScore, 3);
assert.equal(byIssue(1).dsOverridden, false);
assert.deepEqual(byIssue(1).metrics, { PR: "U", IM: "M", EX: "D", PB: "N", VB: "H", FP: "R" });
assert.equal(byIssue(2).dsPoints, 12); // 公式结果 DS 7 ……
assert.equal(byIssue(2).dumbnessScore, 9); // ……但被 ds:9 标签覆盖
assert.equal(byIssue(2).dsOverridden, true);
assert.equal(byIssue(2).dsVector, "DS:1.0/PR:A/IM:N/EX:D/PB:F/VB:W/FP:R"); // 向量保持不变
assert.equal(byIssue(5).dumbnessScore, 10);
assert.equal(byIssue(5).dsPoints, 27);
assert.equal(byIssue(3).metrics, null); // 旧格式
assert.equal(byIssue(3).dsVector, null);
assert.equal(byIssue(3).dumbnessScore, 6);

// 向量往返 / 校验
const sample = { PR: "A", IM: "N", EX: "D", PB: "F", VB: "W", FP: "R" };
assert.ok(isDsMetrics(sample));
assert.ok(!isDsMetrics({ ...sample, PR: "Z" }));
assert.equal(formatVector(sample), "DS:1.0/PR:A/IM:N/EX:D/PB:F/VB:W/FP:R");
assert.deepEqual(parseVector(formatVector(sample)), sample);
assert.equal(parseVector("DS:9.9/PR:A/IM:N/EX:D/PB:F/VB:W/FP:R"), null);
assert.equal(parseVector("DS:1.0/PR:A"), null);
assert.equal(parseOptionCode("A - 需要已是管理员 / 最高权限"), "A");
assert.equal(parseOptionCode("A"), "A");
assert.equal(parseOptionCode("需要"), null);
assert.deepEqual(computeDs(sample), { points: 12, ds: 7 });

// 评分定义自洽：每项等级代码唯一，且至少有一个 0 分等级
for (const m of METRICS) {
  const codes = m.levels.map((l) => l.code);
  assert.equal(new Set(codes).size, codes.length, `${m.key} 等级代码重复`);
  assert.ok(m.levels.some((l) => l.points === 0), `${m.key} 缺少 0 分等级`);
  assert.deepEqual(m.levels.map((l) => l.points), m.levels.map((l) => l.points).slice().sort((a, b) => a - b), `${m.key} 等级未按分数升序`);
}
assert.deepEqual(METRICS.map((m) => m.key), [...METRIC_KEYS]);

// 评分示例都能算出合法 DS
for (const ex of WORKED_EXAMPLES) {
  assert.ok(isDsMetrics(ex.metrics));
  const { ds } = computeDs(ex.metrics);
  assert.ok(ds >= 1 && ds <= 10);
}

// 7) Issue 模板与 scoring.ts 同步：每个指标一个必填下拉，选项逐字一致
const tpl = fs.readFileSync(path.join(__dirname, "..", ".github", "ISSUE_TEMPLATE", "lve-submission.yml"), "utf8");
for (const m of METRICS) {
  assert.ok(tpl.includes(`id: ${m.key.toLowerCase()}\n`), `模板缺少 ${m.key} 下拉`);
  for (const l of m.levels) assert.ok(tpl.includes(JSON.stringify(optionText(l))), `模板缺少选项 ${optionText(l)}`);
}
assert.ok(tpl.includes("required: true"));

// 8) 双语表单：英文/中英标题 + 双语下拉选项也能解析
{
  const metricBlock = METRICS.map((m) => `### ${m.key} · ${m.name} / ${m.nameEn}\n\n${optionText(m.levels[m.key === "PR" ? 2 : 0])}\n`).join("\n");
  const body = [
    "### 产品 / 框架 · Product / framework\n\nSomeOpenAdmin 1.2.3\n",
    "### 漏洞类型 · Type\n\n逻辑洞 / Logic flaw\n",
    metricBlock,
    "### 描述 · Description\n\nEnglish description of a lame finding.\n",
    "### 复现思路 · Reproduction (optional / 可选)\n\n_No response_\n",
    "### 厂商 / 维护者回复 · Vendor reply (optional / 可选)\n\nworks as intended\n",
    "### 声明与同意 · Declarations\n\n- [x] a / A\n- [x] b / B\n",
  ].join("\n");
  const issue: GhIssue = {
    number: 99,
    title: "[LVE] SomeOpenAdmin: admin needs admin",
    body,
    state: "closed",
    state_reason: "completed",
    html_url: "https://github.com/example/lve-fixture/issues/99",
    created_at: "2026-03-01T00:00:00Z",
    closed_at: "2026-03-02T00:00:00Z",
    labels: [{ name: "lve" }],
    user: { login: "intl-user" },
  } as GhIssue;
  const r = buildVulns([issue], []).vulns[0];
  assert.ok(r, "双语表单应被收录");
  assert.equal(r.type, "逻辑洞");
  assert.equal(r.product, "SomeOpenAdmin 1.2.3");
  assert.equal(r.vendorReply, "works as intended");
  assert.equal(r.reproduction, null);
  assert.equal(r.dsVector, "DS:1.0/PR:A/IM:M/EX:D/PB:N/VB:N/FP:R");
  assert.equal(r.dumbnessScore, 2);
}

// 9) 每条英文译文都是完整字符串（站点英文界面使用）
for (const m of METRICS) {
  assert.ok(m.nameEn && m.questionEn);
  for (const l of m.levels) assert.ok(l.labelEn && l.whyEn, `${m.key}:${l.code} 缺少英文`);
}
for (const e of WORKED_EXAMPLES) assert.ok(e.titleEn && e.noteEn);
for (const v of seed) assert.ok(v.en?.title && v.en?.description, `${v.id} 缺少英文译文`);

console.log("sync tests passed");
