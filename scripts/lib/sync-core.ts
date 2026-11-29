/**
 * LVE 同步核心：解析 Issue Form、判定是否收录、分配稳定编号。
 * 纯函数，无网络/文件副作用，方便测试。
 */
import { VULN_TYPES, type Verdict, type Vulnerability, type VulnLocation, type VulnReference, type VulnType } from "../../src/lib/types";
import {
  CORE_METRIC_KEYS,
  EXTRA_METRIC_KEYS,
  METRIC_KEYS,
  computeDs,
  findLevel,
  formatVector,
  parseOptionCode,
  type DsMetrics,
  type MetricKey,
} from "../../src/lib/scoring";

export const LABEL_SUBMISSION = "lve";
/** 带有这些标签的 Issue 一律不收录（即便已关闭） */
export const LABELS_REJECT = ["rejected", "invalid", "duplicate", "wontfix"];

export interface GhLabel {
  name: string;
}
export interface GhIssue {
  number: number;
  title: string;
  body: string | null;
  state: "open" | "closed";
  state_reason?: string | null;
  html_url: string;
  created_at: string;
  closed_at?: string | null;
  labels: Array<GhLabel | string>;
  user: { login: string } | null;
  pull_request?: unknown;
}

export interface SkipReason {
  number: number;
  reason: string;
}

/** 维护者用 `ds:7` 这样的标签人工覆盖最终 DS（1–10）；只有有写权限的人能打标签。 */
export const DS_OVERRIDE_RE = /^ds:(\d{1,2})$/;

const LIMITS = { title: 120, product: 120, short: 4000, reply: 2000 } as const;

function labelNames(issue: GhIssue): string[] {
  return issue.labels.map((l) => (typeof l === "string" ? l : l.name).toLowerCase());
}

/** 把 `### 标题\n\n内容` 形式的 Issue Form 正文拆成 [标题, 内容] */
export function splitSections(body: string): Array<{ heading: string; content: string }> {
  const text = body.replace(/\r\n/g, "\n");
  const parts = text.split(/^###[ \t]+/m).slice(1);
  return parts.map((p) => {
    const nl = p.indexOf("\n");
    const heading = (nl === -1 ? p : p.slice(0, nl)).trim();
    const content = (nl === -1 ? "" : p.slice(nl + 1)).trim();
    return { heading, content };
  });
}

function clean(s: string, max: number): string {
  return s
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, max);
}

function optional(s: string | undefined, max: number): string | null {
  if (s === undefined) return null;
  const t = s.trim();
  if (!t || /^_?no response_?$/i.test(t) || t === "无" || t === "N/A") return null;
  return clean(t, max);
}

type Field =
  | "product"
  | "type"
  | "ds"
  | "summary"
  | "description"
  | "whyHarmless"
  | "location"
  | "affectedVersion"
  | "references"
  | "reproduction"
  | "vendorReply"
  | "consent";

const FIELD_PATTERNS: Array<[Field, RegExp]> = [
  ["consent", /声明|同意|consent|agree|declarations/i],
  ["vendorReply", /厂商反馈|厂商|维护者回复|vendor reply|vendor feedback|vendor\/|reply|response/i],
  ["references", /参考链接|参考|references/i],
  ["whyHarmless", /为何无害|为何不构成|不构成危害|why.{0,40}harmless|why.{0,40}not.{0,20}(real|a) vuln/i],
  ["affectedVersion", /影响版本|affected version|affectedVersion/i],
  ["location", /漏洞位置|^location\b|location \//i],
  ["summary", /看起来像|what it looks like|looks like|漏洞概述|概述|^summary\b/i],
  ["reproduction", /定位|复现|where to look|reproduc/i],
  ["ds", /\bDS\b|弱智指数|dumbness|score/i],
  ["type", /漏洞类型|^type\b|类型/i],
  ["product", /影响产品|产品|框架|product|project/i],
  ["description", /描述|description/i],
];

function matchField(heading: string): Field | null {
  for (const [f, re] of FIELD_PATTERNS) if (re.test(heading)) return f;
  return null;
}

export interface ParsedForm {
  product?: string;
  type?: string;
  /** 旧版表单的自评 DS（新版表单由评分指标计算） */
  ds?: string;
  metrics?: Partial<Record<MetricKey, string>>;
  summary?: string;
  description?: string;
  whyHarmless?: string;
  location?: string;
  affectedVersion?: string;
  references?: string;
  reproduction?: string;
  vendorReply?: string;
  consent?: string;
}


/** 新版表单的“不确定 / Not sure”，以及空值、GitHub 的 _No response_，都视为未评分。 */
export function isUnsureMetric(text: string | undefined): boolean {
  if (text === undefined) return true;
  const t = text.trim();
  if (!t || /^_?no response_?$/i.test(t) || t === "无" || t === "N/A") return true;
  return /不确定|not sure/i.test(t);
}

export function parseForm(body: string): ParsedForm {
  const out: ParsedForm = {};
  for (const { heading, content } of splitSections(body)) {
    const mk = heading.match(new RegExp(`^(${METRIC_KEYS.join("|")})\\b`));
    if (mk) {
      out.metrics = { ...(out.metrics ?? {}), [mk[1]]: content };
      continue;
    }
    const f = matchField(heading);
    if (f && out[f] === undefined) out[f] = content;
  }
  return out;
}

/** 所有勾选框都被勾选，且至少存在一个 */
export function allConsentsChecked(consent: string | undefined): boolean {
  if (!consent) return false;
  const boxes = consent.match(/^\s*-\s*\[[ xX]\]/gm) ?? [];
  if (boxes.length === 0) return false;
  return boxes.every((b) => /\[[xX]\]/.test(b));
}

export type Evaluation =
  | { ok: true; record: Omit<Vulnerability, "id" | "year"> }
  | { ok: false; reason: string };


function parseBullets(text: string | undefined): string[] {
  const raw = optional(text, LIMITS.short);
  if (!raw) return [];
  return raw
    .split(/\n+/)
    .map((line) => line.replace(/^\s*(?:[-*•]|\d+[.)、])+\s*/, "").trim())
    .filter(Boolean)
    .slice(0, 20);
}

function linesFromAnchor(url: string): string | null {
  const m = url.match(/#L(\d+)(?:-L?(\d+))?/i);
  if (!m) return null;
  return m[2] ? `L${m[1]}-L${m[2]}` : `L${m[1]}`;
}

function fileFromGithubBlob(url: string): string | null {
  const m = url.match(/github\.com\/[^/]+\/[^/]+\/blob\/[^/]+\/([^#]+)/);
  return m ? decodeURIComponent(m[1]) : null;
}

function parseLocation(text: string | undefined): { location: VulnLocation | null; locations: VulnLocation[] } {
  const raw = optional(text, LIMITS.short);
  if (!raw) return { location: null, locations: [] };
  const locations: VulnLocation[] = [];
  const seen = new Set<string>();
  const matches = raw.match(/https:\/\/github\.com\/[^\s)\]]+/g) ?? [];
  for (const m of matches) {
    const permalink = m.replace(/[.,;]+$/, "");
    if (seen.has(permalink)) continue;
    seen.add(permalink);
    locations.push({
      file: fileFromGithubBlob(permalink) ?? permalink,
      lines: linesFromAnchor(permalink),
      permalink,
    });
  }
  return { location: locations[0] ?? null, locations };
}

function parseReferences(text: string | undefined): VulnReference[] {
  const raw = optional(text, LIMITS.short);
  if (!raw) return [];
  const refs: VulnReference[] = [];
  const seen = new Set<string>();
  for (const line of raw.split(/\n+/)) {
    const md = line.match(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/);
    let title: string | undefined;
    let url: string | undefined;
    if (md) {
      title = md[1].trim();
      url = md[2].replace(/[.,;]+$/, "");
    } else {
      const found = line.match(/https:\/\/[^\s)\]]+/);
      if (!found) continue;
      url = found[0].replace(/[.,;]+$/, "");
      title = line.replace(found[0], "").replace(/^[\s\-*:：]+|[\s\-*:：]+$/g, "").trim() || url;
    }
    if (!url || seen.has(url)) continue;
    seen.add(url);
    refs.push({ title, url });
  }
  return refs.slice(0, 20);
}

function inferVerdict(type: VulnType): Verdict {
  return type === "误报" ? "false_positive" : "not_exploitable";
}

/** 判断一个 Issue 是否应被收录，并解析为记录（尚无编号）。 */
export function evaluateIssue(issue: GhIssue): Evaluation {
  if (issue.pull_request) return { ok: false, reason: "是 Pull Request" };
  const labels = labelNames(issue);
  if (!labels.includes(LABEL_SUBMISSION)) return { ok: false, reason: `缺少 ${LABEL_SUBMISSION} 标签` };
  if (issue.state !== "closed") return { ok: false, reason: "工单未关闭（维护者关闭后才收录）" };
  if (issue.state_reason === "not_planned") return { ok: false, reason: "以 not planned 关闭（视为拒收）" };
  const rejected = labels.find((l) => LABELS_REJECT.includes(l));
  if (rejected) return { ok: false, reason: `带有拒收标签 ${rejected}` };
  if (!issue.body) return { ok: false, reason: "正文为空" };

  const form = parseForm(issue.body);
  if (!allConsentsChecked(form.consent)) return { ok: false, reason: "声明未全部勾选" };

  const product = optional(form.product, LIMITS.product);
  if (!product) return { ok: false, reason: "缺少产品/框架" };
  const description = optional(form.summary, LIMITS.short) ?? optional(form.description, LIMITS.short);
  if (!description) return { ok: false, reason: "缺少概述" };
  const loc = parseLocation(form.location);
  const whyHarmless = parseBullets(form.whyHarmless);
  const references = parseReferences(form.references);
  const affectedVersion = optional(form.affectedVersion, LIMITS.product);
  const reproduction = optional(form.reproduction, LIMITS.short) ?? optional(form.location, LIMITS.short);

  const typeRaw = (form.type ?? "").trim();
  // 下拉选项是“中文 / English”双语文本，取前面的中文键
  const type: VulnType = (VULN_TYPES.find((t) => typeRaw === t || typeRaw.startsWith(`${t} /`) || typeRaw.startsWith(`${t}/`)) ?? "其他") as VulnType;

  // —— 评分：核心六项齐全则按公式（v1.1 增补项可空，缺省计 0 分）；否则等维护者 ds:N，或默认低分 1 ——
  const rawMetrics = form.metrics ?? {};
  const codes: Partial<DsMetrics> = {};
  let anyCore = false;
  let coreIncomplete = false;
  for (const k of CORE_METRIC_KEYS) {
    const raw = rawMetrics[k];
    if (isUnsureMetric(raw)) {
      coreIncomplete = true;
      continue;
    }
    anyCore = true;
    const code = parseOptionCode(raw ?? "");
    if (!code || !findLevel(k, code)) return { ok: false, reason: `评分指标 ${k} 缺失或无效` };
    codes[k] = code;
  }
  for (const k of EXTRA_METRIC_KEYS) {
    const raw = rawMetrics[k];
    if (isUnsureMetric(raw)) continue;
    const code = parseOptionCode(raw ?? "");
    if (!code || !findLevel(k, code)) return { ok: false, reason: `评分指标 ${k} 缺失或无效` };
    codes[k] = code;
  }

  let metrics: DsMetrics | null = null;
  let dsPoints: number | null = null;
  let dsVector: string | null = null;
  let ds: number;
  if (!coreIncomplete && CORE_METRIC_KEYS.every((k) => codes[k])) {
    metrics = codes as DsMetrics;
    const r = computeDs(metrics);
    ds = r.ds;
    dsPoints = r.points;
    dsVector = formatVector(metrics);
  } else if (!anyCore) {
    const dsMatch = (form.ds ?? "").match(/\d+/);
    const dsNum = dsMatch ? parseInt(dsMatch[0], 10) : NaN;
    if (Number.isFinite(dsNum) && dsNum >= 1 && dsNum <= 10) {
      ds = dsNum;
    } else if (!dsMatch) {
      ds = 1;
    } else {
      return { ok: false, reason: "缺少评分指标，且 DS 不在 1-10 范围" };
    }
  } else {
    ds = 1;
  }

  let dsOverridden = false;
  for (const l of labels) {
    const m = l.match(DS_OVERRIDE_RE);
    if (!m) continue;
    const n = parseInt(m[1], 10);
    if (n >= 1 && n <= 10) {
      if (n !== ds) dsOverridden = true;
      ds = n;
      break;
    }
  }

  const title = clean(issue.title.replace(/^\s*\[\s*LVE\s*\]\s*/i, ""), LIMITS.title);
  if (!title) return { ok: false, reason: "标题为空" };

  const created = new Date(issue.created_at);
  if (Number.isNaN(created.getTime())) return { ok: false, reason: "created_at 无效" };

  return {
    ok: true,
    record: {
      title,
      product,
      type,
      dumbnessScore: ds,
      dsVector,
      metrics,
      dsPoints,
      dsOverridden,
      description,
      reproduction,
      vendorReply: optional(form.vendorReply, LIMITS.reply),
      submitter: issue.user?.login ?? "ghost",
      issueUrl: issue.html_url,
      createdAt: created.toISOString(),
      issueNumber: issue.number,
      example: false,
      source: "issue",
      sourceUrl: loc.location?.permalink ?? null,
      summary: description,
      whyHarmless,
      location: loc.location,
      locations: loc.locations,
      affectedVersion,
      affectedCommit: null,
      references,
      verdict: inferVerdict(type),
      oneLiner: "",
      cwe: null,
    },
  };
}

export interface BuildResult {
  vulns: Vulnerability[];
  skipped: SkipReason[];
}

/**
 * 编号规则：
 *  - 已在 existing 中出现过的 Issue 沿用原编号（稳定）。
 *  - 新收录的 Issue 按创建时间（再按 Issue 编号）排序，接在其所属年份已有最大序号之后依次编号。
 *  - 示例条目（example: true）不占用序号；一旦存在真实条目，示例条目即被丢弃。
 *  - 站内审计条目（source: "audit"）永久保留，占用已分配编号，不会被同步覆盖或复用。
 */
export function isAuditRecord(v: Pick<Vulnerability, "source" | "example">): boolean {
  return v.source === "audit" && !v.example;
}

export function buildVulns(issues: GhIssue[], existing: Vulnerability[]): BuildResult {
  const skipped: SkipReason[] = [];
  const accepted: Array<Omit<Vulnerability, "id" | "year">> = [];
  for (const issue of issues) {
    const ev = evaluateIssue(issue);
    if (ev.ok) accepted.push(ev.record);
    else if (issue.labels && labelNames(issue).includes(LABEL_SUBMISSION)) skipped.push({ number: issue.number, reason: ev.reason });
  }

  const audit = existing.filter((v) => isAuditRecord(v));
  const reservedIds = new Set(audit.map((v) => v.id));
  const issued = existing.filter((v) => !v.example && v.issueNumber !== null && !isAuditRecord(v));
  const idByIssue = new Map<number, string>();
  const maxSeq = new Map<number, number>();
  const seqOf = (id: string) => parseInt(id.split("-")[2] ?? "0", 10) || 0;
  const takeSeq = (id: string) => {
    const y = parseInt(id.split("-")[1] ?? "0", 10);
    maxSeq.set(y, Math.max(maxSeq.get(y) ?? 0, seqOf(id)));
  };
  for (const v of audit) takeSeq(v.id);
  for (const v of issued) {
    idByIssue.set(v.issueNumber as number, v.id);
    takeSeq(v.id);
  }

  const ordered = accepted
    .slice()
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt) || (a.issueNumber ?? 0) - (b.issueNumber ?? 0));

  const vulns: Vulnerability[] = audit.map((v) => ({ ...v }));
  for (const rec of ordered) {
    const year = new Date(rec.createdAt).getUTCFullYear();
    let id = rec.issueNumber !== null ? idByIssue.get(rec.issueNumber) : undefined;
    if (id && reservedIds.has(id)) id = undefined;
    if (!id) {
      let next = (maxSeq.get(year) ?? 0) + 1;
      let candidate = `LVE-${year}-${String(next).padStart(4, "0")}`;
      while (reservedIds.has(candidate)) {
        next += 1;
        candidate = `LVE-${year}-${String(next).padStart(4, "0")}`;
      }
      maxSeq.set(year, next);
      id = candidate;
    }
    vulns.push({ id, year: parseInt(id.split("-")[1], 10), ...rec });
  }
  vulns.sort((a, b) => a.id.localeCompare(b.id));
  return { vulns, skipped };
}
