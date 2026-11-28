import type { ReactNode } from "react";

export function StatTile({ label, children, sub }: { label: string; children: ReactNode; sub?: ReactNode }) {
  return (
    <div className="min-w-0 border border-line bg-panel px-3 py-3 sm:px-4">
      <p className="label-mono truncate">{label}</p>
      <div className="mt-1 font-mono text-2xl font-bold leading-none text-neon sm:text-3xl">{children}</div>
      {sub && <div className="mt-2 truncate text-xs text-muted">{sub}</div>}
    </div>
  );
}
