import type { Metadata } from "next";
import { Suspense } from "react";
import { VulnExplorer } from "@/components/VulnExplorer";
import { getAllVulns, getYears } from "@/lib/vulns";

export const metadata: Metadata = {
  title: "漏洞库",
  description: "LVE 全部收录条目：支持关键词搜索，按类型、年份、DS 筛选。",
  alternates: { canonical: "/vulns" },
};

export default function VulnsPage() {
  const items = getAllVulns();
  return (
    <div>
      <p className="label-mono text-neon">LVE DATABASE</p>
      <h1 className="mt-1 font-mono text-3xl font-black text-fg">漏洞库</h1>
      <p className="mt-2 mb-6 max-w-3xl text-sm leading-6 text-muted">
        全部已收录条目。编号格式为 <code className="font-mono text-amber">LVE-YYYY-NNNN</code>，DS（Dumbness Score）1-10，越高越弱智。
      </p>
      <Suspense fallback={<p className="font-mono text-sm text-muted">加载中…</p>}>
        <VulnExplorer items={items} years={getYears()} />
      </Suspense>
    </div>
  );
}
