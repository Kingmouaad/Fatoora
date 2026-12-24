export default function Loading() {
  return (
    <div role="status" className="mx-auto max-w-[1120px] motion-safe:animate-pulse">
      <span className="sr-only">Loading…</span>
      <div className="mb-4 grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="card h-[106px]" />
        ))}
      </div>
      <div className="card h-80" />
    </div>
  );
}
