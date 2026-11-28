import { getDict, type Locale } from "@/lib/i18n";

export function HowItWorks({ lang }: { lang: Locale }) {
  const t = getDict(lang).how;
  return (
    <section aria-labelledby="how-title">
      <p className="eyebrow">{t.eyebrow}</p>
      <h2 id="how-title" className="h-section mt-1">{t.title}</h2>
      <ol className="mt-5 mb-0! grid list-none items-stretch gap-4 pl-0! md:grid-cols-3">
        {t.steps.map((s) => (
          <li key={s.n} className="panel card-link relative mt-0! flex h-full flex-col p-5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-neon/12 font-mono text-sm font-bold text-neon ring-1 ring-neon/30">{s.n}</span>
            <h3 className="mt-4 text-base font-semibold text-fg">{s.title}</h3>
            <p className="mt-1.5 text-sm leading-6 text-muted">{s.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
