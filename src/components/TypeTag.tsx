import { getDict, type Locale } from "@/lib/i18n";
import { typeLabel } from "@/lib/localize";

export function TypeTag({ type, lang }: { type: string; lang: Locale }) {
  return <span className="chip">{typeLabel(type, lang)}</span>;
}

export function ExampleTag({ lang }: { lang: Locale }) {
  const d = getDict(lang).tag;
  return (
    <span
      title={d.exampleTitle}
      className="inline-block whitespace-nowrap rounded-full border border-amber/50 bg-amber/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber"
    >
      {d.example}
    </span>
  );
}
