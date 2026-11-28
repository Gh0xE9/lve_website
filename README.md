# LVE · 弱智洞收录中心

**LVE（Lame Vulnerabilities and Exposures）** 是 CVE 的反向幽默版：CVE 收录高质量漏洞，LVE 收录**开源框架里的默认口令**，以及**白盒审计挖出来、安全人员一看就觉得“然并卵”的弱智洞**，还有厂商迷惑行为。

界面做成正经漏洞库的样子（编号、DS 评级徽章、记录元数据面板），幽默留给内容本身。

> ⚠️ 娱乐性、社区性质项目，不替代、不隶属于 CVE / CNVD / NVD。所有收录内容**公开**，不含任何利用代码；若有人拿公开内容去利用并造成后果，由利用者与提交者自行承担，与本站及维护者无关。完整条款见 [DISCLAIMER.md](./DISCLAIMER.md) 与站内 `/about`。

## 工作方式

```
用户在 GitHub 提交 Issue（模板 lve-submission.yml，自动带 `lve` 标签）
        │
维护者审核 → 关闭 Issue（Completed）= 收录
        │
GitHub Actions（sync.yml）运行 scripts/sync-issues.ts
        │  读取已关闭的 lve Issue → 解析表单 → 分配 LVE-YYYY-NNNN → 写入 data/vulns.json → 提交到默认分支
        ▼
Vercel 检测到提交 → 自动重新部署 → 条目上站
```

- 站点是纯只读、无登录的静态站（Next.js App Router，构建时读取 `data/vulns.json`）。
- 触发时机：关闭 / 重新打开 / 编辑 / 改标签（`issues` 事件，立即同步）+ 每 6 小时兜底 + 手动 `workflow_dispatch`。

### 收录规则（同步脚本）

| 条件 | 结果 |
| --- | --- |
| Issue 带 `lve` 标签，且已**关闭**，关闭原因为 **Completed** | ✅ 收录 |
| 仍是 open | ❌ 不收录（尚未被维护者接受） |
| 以 **Not planned** 关闭 | ❌ 拒收 |
| 带有 `rejected` / `invalid` / `duplicate` / `wontfix` 标签 | ❌ 拒收 |
| 表单里的“声明与同意”没有全部勾选 | ❌ 不收录 |
| 缺少产品 / 描述，或 DS 不在 1–10 | ❌ 不收录 |
| 已收录的 Issue 被重新打开 | 下次同步后从站点移除 |
| 类型不在预设列表 | 归入 `其他` |

> 标签约定：`lve`（模板自动添加；sync 工作流会自动创建该标签）= 提交；`rejected` 等 = 拒收。**不需要** `accepted` 标签，“关闭工单”本身就是接受。

### 编号规则

`LVE-YYYY-NNNN`：YYYY 为 Issue **创建**年份，NNNN 在当年内递增。

- 已经发出的编号**永不改变**（按 Issue 编号记忆在 `data/vulns.json` 里）。
- 新收录的 Issue 按**创建时间**排序，接在该年已有最大序号之后依次编号。因此：编号是按创建顺序分配的，但如果较早创建的 Issue 较晚才被关闭，它拿到的是当时最新的序号，不会抢占已发出的编号。
- 首次出现真实条目时，随站点附带的虚构**示例条目**（`example: true`）会被自动丢弃。

### 数据模型

`data/vulns.json` 是 `Vulnerability[]`（见 [`src/lib/types.ts`](./src/lib/types.ts)）：

`id`、`title`、`product`、`type`（默认密码/弱口令/信息泄露/逻辑洞/自欺欺人修复/厂商迷惑行为/误报/其他）、`dumbnessScore`（1–10）、`description`、`reproduction | null`、`vendorReply | null`、`submitter`（Issue 作者，以 GitHub 为准）、`issueUrl`、`createdAt`、`year`，另有 `issueNumber`（同步用）与 `example`（是否示例）。

## 本地运行

需要 Node.js ≥ 20.9。

```bash
npm install
cp .env.example .env.local      # 按需修改 NEXT_PUBLIC_LVE_REPO
npm run dev                     # http://localhost:3000
npm run lint && npm run build   # 校验与生产构建
npm start                       # 运行生产构建
```

### 同步脚本

```bash
npm test                                                       # 用 fixture 测试解析与编号（无需联网）
npx tsx scripts/sync-issues.ts --fixture scripts/fixtures/issues.sample.json --dry-run   # 用 fixture 试跑
GITHUB_REPOSITORY=owner/name npm run sync:dry                  # 真实仓库试跑（公开仓库可不带 token，但有 60 次/小时限额）
GITHUB_REPOSITORY=owner/name GITHUB_TOKEN=*** npm run sync     # 真实同步并写文件
```

`GITHUB_TOKEN` 只从环境变量读取，**不要写进仓库**。在 GitHub Actions 里由 `secrets.GITHUB_TOKEN` 自动提供。

## 部署（Vercel + GitHub Actions）

1. **把代码放到 GitHub 仓库**（Issue 必须在 GitHub 上收，Gitea 的 Issue 不参与）。本项目的源码默认仓库名为 `Gh0xE9/novuln_website`。
2. 在该 GitHub 仓库：
   - **Settings → Issues**：确保 Issues 已开启。
   - **Settings → Actions → General → Workflow permissions**：选 **Read and write permissions**（同步工作流需要提交 `data/vulns.json` 和创建标签）。
   - 如果仓库名不是 `Gh0xE9/novuln_website`，同时修改 `.github/ISSUE_TEMPLATE/config.yml` 里的链接。
3. 在 [Vercel](https://vercel.com/new) 导入该 GitHub 仓库（Framework Preset: **Next.js**，其余默认；`vercel.json` 已就绪）。
4. 在 Vercel **Project → Settings → Environment Variables** 添加：

   | 变量 | 值 | 说明 |
   | --- | --- | --- |
   | `NEXT_PUBLIC_LVE_REPO` | `owner/name` | 收录 Issue 所在仓库；决定“提交”按钮和详情页的 Issue 链接。未设置时默认 `Gh0xE9/novuln_website`。 |
   | `NEXT_PUBLIC_SITE_URL` | `https://你的域名` | 可选；用于 canonical / Open Graph / sitemap。不设置则自动用 Vercel 生产域名。 |

5. 之后维护者关闭 Issue → Actions 提交 `data/vulns.json` → Vercel 自动部署。也可在 Actions 页手动运行 **Sync LVE records**。

> GitHub Actions 用 `GITHUB_TOKEN` 推送的提交不会再触发其它 Actions，但 Vercel 的 Git 集成依然会对该提交触发部署。如果仓库开启了 branch protection，请允许 `github-actions[bot]` 直接推送，或改用 PAT / 部署钩子。

## 如何提交一个弱智洞

1. 打开站点的「提交指南」，或直接访问 `https://github.com/<owner>/<repo>/issues/new?template=lve-submission.yml`。
2. 填写：产品 / 框架、类型、DS（1–10）、描述；可选填复现思路与厂商回复（**严禁 PoC / payload**）。
3. 勾选全部声明（非真实高危、无利用代码、无敏感数据、内容公开且后果自负）并提交。
4. 等待维护者审核；**关闭工单（Completed）后自动收录并分配编号**。

### 适合收录的

- 开源框架的出厂默认口令（admin/admin 等）。
- 白盒审计发现、但价值极低的问题：要先是管理员才能触发的“提权”、Self-XSS、仅 DEBUG / 测试代码里的硬编码口令。
- “修复”就是把按钮藏起来 / 改成 feature 的迷惑行为，扫描器误报。

### 不收录的

- 真实可被利用的高危漏洞（请走 CVE / CNVD / 项目安全公告流程）。
- 利用代码、PoC、payload、扫描 / 攻击工具、攻击教程。
- 真实凭据、个人信息、内部地址、未公开资产。

## 项目结构

```
.
├── .github/
│   ├── ISSUE_TEMPLATE/{lve-submission.yml,config.yml}   # Issue 表单
│   └── workflows/sync.yml                               # 同步工作流
├── data/vulns.json                                      # 数据（含虚构示例条目，真实条目收录后自动替换）
├── scripts/
│   ├── sync-issues.ts                                   # GitHub Issues → data/vulns.json
│   ├── test-sync.ts                                     # 解析 / 编号测试
│   ├── lib/sync-core.ts                                 # 解析、收录判定、编号（纯函数）
│   └── fixtures/issues.sample.json                      # 测试用 Issue 夹具（虚构）
├── src/
│   ├── app/                                             # /, /vulns, /vulns/[id], /submit, /hall-of-fame, /about, 404, sitemap, OG
│   ├── components/                                      # Header / Footer / RecordTable / VulnExplorer / DsBadge …
│   └── lib/                                             # 类型、数据读取与统计、DS 分级、站点配置、免责声明文案
├── DISCLAIMER.md  LICENSE  vercel.json  next.config.mjs  eslint.config.mjs  postcss.config.mjs
```

## DS 评级配色

| DS | 等级 | 颜色 |
| --- | --- | --- |
| 1–3 | 轻度 MILD | 灰 |
| 4–6 | 中度 MODERATE | 黄 |
| 7–8 | 重度 SEVERE | 橙 |
| 9–10 | 离谱 ABSURD | 红 |

## 安全与隐私

- 不实现任何利用、扫描、攻击功能；无登录，无追踪 Cookie，不收集访客数据。
- Issue 内容一律作为纯文本渲染（不使用 `dangerouslySetInnerHTML`），详情页的 Issue 链接只接受 `https://github.com/…`。
- 所有外部链接统一使用 `target="_blank" rel="noopener noreferrer"`。
- 响应带有基础安全头（`X-Content-Type-Options`、`X-Frame-Options`、`Referrer-Policy`、`Permissions-Policy`）。

## 许可

MIT，见 [LICENSE](./LICENSE)。
