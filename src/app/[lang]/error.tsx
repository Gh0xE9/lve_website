"use client";

import { usePathname } from "next/navigation";
import { getDict } from "@/lib/i18n";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const lang = (usePathname() || "").startsWith("/en") ? "en" : "zh";
  const d = getDict(lang).error;
  return (
    <section className="mx-auto max-w-xl py-16 text-center">
      <p className="ds-fg text-6xl font-extrabold tracking-tight" data-tier="absurd">500</p>
      <h1 className="mt-4 text-2xl font-bold text-fg">{d.title}</h1>
      <p className="mt-2 text-sm text-muted">{d.body}</p>
      <button type="button" onClick={reset} className="btn-primary mt-6">{d.retry}</button>
    </section>
  );
}
