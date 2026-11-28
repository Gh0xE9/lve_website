import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "页面未找到", robots: { index: false } };

export default function NotFound() {
  return (
    <section className="mx-auto max-w-xl py-16 text-center">
      <p className="font-mono text-6xl font-black text-neon">404</p>
      <h1 className="mt-4 font-mono text-xl font-bold text-fg">LVE 编号不存在</h1>
      <p className="mt-2 text-sm leading-6 text-muted">
        这个页面不存在。好消息是：这一次不算弱智洞，只是你的链接写错了。
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary">返回首页</Link>
        <Link href="/vulns" className="btn-ghost">浏览漏洞库</Link>
      </div>
    </section>
  );
}
