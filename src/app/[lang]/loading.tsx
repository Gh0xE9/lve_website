export default function Loading() {
  return (
    <div className="space-y-6" role="status" aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading…</span>
      <div className="skeleton h-9 w-1/3" />
      <div className="skeleton h-4 w-2/3" />
      <div className="panel">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex items-center gap-4 border-b border-line/70 px-5 py-4 last:border-b-0">
            <div className="skeleton h-4 w-28" />
            <div className="skeleton h-4 flex-1" />
            <div className="skeleton hidden h-4 w-24 md:block" />
          </div>
        ))}
      </div>
    </div>
  );
}
