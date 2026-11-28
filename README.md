# LVE · 弱智洞收录中心

LVE（Lame Vulnerabilities and Exposures）是 CVE 的反向幽默版，专门收录开源框架的默认口令、白盒审计挖出来却没啥用的漏洞，以及厂商迷惑行为。

> 娱乐项目，与 CVE / CNVD / NVD 无关。收录内容全部公开，不含利用代码；若有人拿去利用，后果由利用者和提交者自负，与本站无关。详见 [DISCLAIMER.md](./DISCLAIMER.md)。

网站支持中文 / English 切换（`/zh`、`/en`），首次访问按浏览器语言自动跳转。

## 本地运行

```bash
npm install
npm run dev   # http://localhost:3000
```

## 部署

1. 把仓库放到 GitHub，开启 Issues，并在 Settings → Actions → General 里把 Workflow permissions 设为 Read and write。
2. 在 Vercel 导入该仓库，用默认的 Next.js 配置即可。
3. 如果仓库名不是 `Gh0xE9/lve_website`，在 Vercel 设置环境变量 `NEXT_PUBLIC_LVE_REPO=owner/name`。

## 提交漏洞

1. 在 GitHub 用「提交 LVE 条目」模板新建 Issue，勾选全部声明。
2. 维护者审核后关闭 Issue，即自动收录、分配 `LVE-YYYY-NNNN` 编号并更新网站。
3. 评分规则（六项指标 → DS 1–10）见网站 `/scoring` 页，源码在 `src/lib/scoring.ts`。

## 许可

MIT
