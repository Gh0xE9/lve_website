"use client";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="mx-auto max-w-xl py-16 text-center">
      <p className="font-mono text-5xl font-black text-ds-red">500</p>
      <h1 className="mt-4 font-mono text-xl font-bold text-fg">页面出错了</h1>
      <p className="mt-2 text-sm text-muted">这次是我们的问题，欢迎收录为 LVE。</p>
      <button type="button" onClick={reset} className="btn-primary mt-6">重试</button>
    </section>
  );
}
