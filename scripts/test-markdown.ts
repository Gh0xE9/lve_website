/** Markdown 渲染与消毒自测：tsx scripts/test-markdown.ts */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "path";
import { markdownPlainText, renderMarkdown, sanitizeHref, scrubRefArtifacts } from "../src/lib/markdown";
import type { Vulnerability } from "../src/lib/types";

function has(html: string, re: RegExp, msg?: string) {
  assert.ok(re.test(html), msg ?? `expected ${re} in:\n${html}`);
}
function notHas(html: string, re: RegExp, msg?: string) {
  assert.ok(!re.test(html), msg ?? `did not expect ${re} in:\n${html}`);
}

// 基本语法
const basic = renderMarkdown("这是 **粗体** 和 `code`，还有 [链接](https://example.com/a)。");
has(basic, /<strong>粗体<\/strong>/);
has(basic, /<code>code<\/code>/);
has(basic, /<a[^>]*href="https:\/\/example\.com\/a"/);
has(basic, /rel="noopener noreferrer"/);
has(basic, /target="_blank"/);
notHas(basic, /\*\*粗体\*\*/);

const list = renderMarkdown("- 一项\n- 二项");
has(list, /<ul>/);
has(list, /<li>一项<\/li>/);

const quote = renderMarkdown("> **LVE 视角**：理论上严重");
has(quote, /<blockquote>/);
has(quote, /<strong>LVE 视角<\/strong>/);
notHas(quote, /^&gt;|\*\*LVE/, "blockquote should not stay raw");

// XSS：脚本、事件、javascript:、原始 HTML
const xss = renderMarkdown('你好 <script>alert(1)</script> <img src=x onerror="alert(1)"> [点](javascript:alert(1)) <a href="javascript:alert(2)">y</a>');
notHas(xss, /<script/i);
notHas(xss, /onerror/i);
notHas(xss, /javascript:/i);
notHas(xss, /alert\(/);

const htmlInj = renderMarkdown('<iframe src="https://evil.example"></iframe><svg onload=alert(1)>');
notHas(htmlInj, /<iframe/i);
notHas(htmlInj, /<svg/i);
notHas(htmlInj, /onload/i);

const dataUrl = renderMarkdown("[x](data:text/html,<script>alert(1)</script>)");
notHas(dataUrl, /data:/i);
notHas(dataUrl, /href="/); // 非法协议的链接被降级为 span

// 解析残留
assert.equal(scrubRefArtifacts("核弹**[reference:4]。"), "核弹**。");
assert.equal(scrubRefArtifacts("最好的防御。**"), "最好的防御。");
assert.equal(scrubRefArtifacts("**两边都有**"), "**两边都有**");

assert.equal(
  sanitizeHref("https://www.huaweicloud.com/intl/zh-cn/notice/x.html[reference:11"),
  "https://www.huaweicloud.com/intl/zh-cn/notice/x.html",
);
const withRef = renderMarkdown("**看起来像核弹**[reference:4]。");
has(withRef, /<strong>看起来像核弹<\/strong>。/);
notHas(withRef, /reference:/i);

// 真实条目 0038：粗体、列表项里的强调、引用块、行内代码
const catalog = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "vulns.json"), "utf8")) as Vulnerability[];
const v = catalog.find((x) => x.id === "LVE-2026-0038");
assert.ok(v, "catalog must include LVE-2026-0038");
const summary = renderMarkdown(v.summary || v.description);
has(summary, /<strong>9\.2<\/strong>/);
has(summary, /<strong>看起来像是一颗随时会炸的核弹<\/strong>/);
notHas(summary, /\[reference:/);
notHas(summary, /\*\*9\.2\*\*/);

const whyHtml = (v.whyHarmless ?? []).map((item) => renderMarkdown(item));
assert.ok(whyHtml.some((h) => /<strong>崩溃一个 worker 需要 ~60 GB 单连接流量<\/strong>/.test(h)));
assert.ok(whyHtml.some((h) => /<blockquote>/.test(h) && /LVE 视角/.test(h)));
assert.ok(whyHtml.every((h) => !h.includes("[reference:")));

const loc = renderMarkdown(v.reproduction ?? "");
has(loc, /<code>src\/http\/ngx_http_v2\.c<\/code>/);
notHas(loc, /`src\/http/);

const vendor = renderMarkdown(v.vendorReply ?? "");
has(vendor, /F5 已于/);
notHas(vendor, /\[reference:/);

const plain = markdownPlainText(v.summary);
assert.ok(plain.includes("9.2"));
assert.ok(!plain.includes("**"));
assert.ok(!plain.includes("[reference:"));

console.log("markdown tests passed");
