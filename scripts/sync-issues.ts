/**
 * LVE 同步脚本：GitHub Issues → data/vulns.json
 *
 * 用法：
 *   npx tsx scripts/sync-issues.ts                    # 线上同步（需要 GITHUB_REPOSITORY；GITHUB_TOKEN 可选）
 *   npx tsx scripts/sync-issues.ts --dry-run          # 只打印结果，不写文件
 *   npx tsx scripts/sync-issues.ts --fixture f.json   # 使用本地 Issue JSON，不联网
 *   npx tsx scripts/sync-issues.ts --out path.json    # 指定输出文件
 */
import fs from "node:fs";
import path from "node:path";
import { buildVulns, LABEL_SUBMISSION, type GhIssue } from "./lib/sync-core";
import type { Vulnerability } from "../src/lib/types";

const args = process.argv.slice(2);
const flag = (n: string) => args.includes(n);
const opt = (n: string) => {
  const i = args.indexOf(n);
  return i >= 0 ? args[i + 1] : undefined;
};

const root = path.resolve(__dirname, "..");
const outFile = path.resolve(opt("--out") ?? path.join(root, "data", "vulns.json"));
const dryRun = flag("--dry-run");
const fixture = opt("--fixture");

async function fetchIssues(): Promise<GhIssue[]> {
  if (fixture) return JSON.parse(fs.readFileSync(path.resolve(fixture), "utf8")) as GhIssue[];

  const repo = process.env.GITHUB_REPOSITORY || process.env.NEXT_PUBLIC_LVE_REPO;
  if (!repo || !/^[\w.-]+\/[\w.-]+$/.test(repo)) {
    throw new Error("请设置 GITHUB_REPOSITORY=owner/name（GitHub Actions 中会自动提供）");
  }
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "lve-sync",
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  const all: GhIssue[] = [];
  for (let page = 1; page <= 50; page++) {
    const url =
      `https://api.github.com/repos/${repo}/issues?state=closed&labels=${LABEL_SUBMISSION}` +
      `&sort=created&direction=asc&per_page=100&page=${page}`;
    const res = await fetch(url, { headers });
    if (!res.ok) throw new Error(`GitHub API ${res.status} ${res.statusText}: ${await res.text()}`);
    const batch = (await res.json()) as GhIssue[];
    all.push(...batch);
    if (batch.length < 100) break;
  }
  return all;
}

function readExisting(): Vulnerability[] {
  try {
    return JSON.parse(fs.readFileSync(outFile, "utf8")) as Vulnerability[];
  } catch {
    return [];
  }
}

async function main() {
  const issues = await fetchIssues();
  const existing = readExisting();
  const { vulns, skipped } = buildVulns(issues, existing);

  for (const s of skipped) console.log(`skip #${s.number}: ${s.reason}`);
  console.log(`issues fetched: ${issues.length}, accepted: ${vulns.length}, skipped: ${skipped.length}`);

  // 还没有任何真实收录（含站内审计条目）时，保留随站点附带的示例条目，保证网站不是空的。
  // buildVulns 已把 source:"audit" 的条目并入 vulns，因此有审计数据时不会误删。
  const next = vulns.length === 0 ? existing : vulns;
  const json = JSON.stringify(next, null, 2) + "\n";

  if (dryRun) {
    console.log("--dry-run: 不写文件。结果预览：");
    console.log(next.map((v) => `${v.id}  DS${v.dumbnessScore}  ${v.type}  ${v.title}`).join("\n"));
    return;
  }
  const prev = fs.existsSync(outFile) ? fs.readFileSync(outFile, "utf8") : "";
  if (prev === json) console.log("data/vulns.json 无变化");
  else {
    fs.writeFileSync(outFile, json);
    console.log(`已写入 ${path.relative(root, outFile)}（${next.length} 条）`);
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
