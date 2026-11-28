export function TypeTag({ type }: { type: string }) {
  return (
    <span className="inline-block whitespace-nowrap border border-line-2 bg-panel-2 px-2 py-0.5 font-mono text-xs text-fg/90">
      {type}
    </span>
  );
}

export function ExampleTag() {
  return (
    <span className="inline-block whitespace-nowrap border border-amber/60 bg-amber/10 px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-amber">
      示例 EXAMPLE
    </span>
  );
}
