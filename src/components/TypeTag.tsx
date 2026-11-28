import { getDict, type Locale } from "@/lib/i18n";
import { typeLabel } from "@/lib/localize";

export function TypeTag({ type, lang, onDark = false }: { type: string; lang: Locale; onDark?: boolean }) {
  return <span className={onDark ? "chip-on-dark" : "chip"}>{typeLabel(type, lang)}</span>;
}

export function ExampleTag({ lang, onDark = false }: { lang: Locale; onDark?: boolean }) {
  const d = getDict(lang).tag;
  return (
    <span
      title={d.exampleTitle}
      className={
        onDark
          ? "chip-on-dark"
          : "inline-block whitespace-nowrap rounded-full border border-amber/50 bg-amber/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber"
      }
    >
      {d.example}
    </span>
  );
}
