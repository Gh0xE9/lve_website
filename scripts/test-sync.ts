/** 同步逻辑自测：npm test */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { buildVulns, parseForm, allConsentsChecked, type GhIssue } from "./lib/sync-core";
import { VULN_TYPES, type Vulnerability } from "../src/lib/types";

const issues = JSON.parse(
  fs.readFileSync(path.join(__dirname, "fixtures", "issues.sample.json"), "utf8"),
) as GhIssue[];

// 1) 首次同步：示例条目被丢弃，只收录通过校验的 4 条，按创建时间编号
const seed = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "vulns.json"), "utf8")) as Vulnerability[];
const first = buildVulns(issues, seed);
const ids = first.vulns.map((v) => `${v.id}#${v.issueNumber}`);
assert.deepEqual(ids, [
  "LVE-2025-0001#1",
  "LVE-2025-0002#2",
  "LVE-2025-0003#3",
  "LVE-2026-0001#5",
]);
assert.ok(first.vulns.every((v) => !v.example));
assert.equal(first.vulns.find((v) => v.issueNumber === 5)?.type, "其他");
assert.equal(first.vulns.find((v) => v.issueNumber === 1)?.vendorReply, "已经看不到按钮了，问题解决。");
assert.equal(first.vulns.find((v) => v.issueNumber === 3)?.reproduction, null);
assert.equal(first.vulns.find((v) => v.issueNumber === 3)?.title, "虚构框架 A 的 admin/admin");
assert.equal(first.vulns.find((v) => v.issueNumber === 2)?.dumbnessScore, 8);
assert.ok(first.vulns.every((v) => (VULN_TYPES as readonly string[]).includes(v.type)));
assert.ok(first.vulns.every((v) => v.dumbnessScore >= 1 && v.dumbnessScore <= 10));
const skippedNums = first.skipped.map((s) => s.number).sort((a, b) => a - b);
assert.deepEqual(skippedNums, [4, 6, 7, 8, 9, 11]); // 开放中 / not planned / 未勾选 / 拒收标签 / DS 越界 / PR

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
for (const v of first.vulns) assert.equal(third.vulns.find((x) => x.issueNumber === v.issueNumber)?.id, v.id);

// 4) 重新打开后不再收录
const reopened = issues.map((i) => (i.number === 2 ? { ...i, state: "open" as const } : i));
assert.ok(!buildVulns(reopened, first.vulns).vulns.some((v) => v.issueNumber === 2));

// 5) 解析细节
assert.equal(parseForm("### 产品 / 框架 (Product)\n\nFoo\n\n### 描述 (Description)\n\nBar").product, "Foo");
assert.equal(allConsentsChecked("- [x] a\n- [X] b"), true);
assert.equal(allConsentsChecked("- [x] a\n- [ ] b"), false);
assert.equal(allConsentsChecked(undefined), false);

console.log("sync tests passed");
