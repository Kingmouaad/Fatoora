export default function Loading() {
  return (
    <div role="status" className="mx-auto max-w-[1120px] motion-safe:animate-pulse">
      <span className="sr-only">Loading…</span>
      <div className="mb-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_330px]">
        <div className="card h-[340px]" />
        <div className="card h-[340px] max-lg:hidden" />
      </div>
      <div className="card h-80" />
    </div>
  );
}
