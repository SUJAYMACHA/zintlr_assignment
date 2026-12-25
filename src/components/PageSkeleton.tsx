function SkeletonCard({ rows }: { rows: number }) {
  return (
    <div className="animate-pulse rounded-lg bg-white p-5">
      <div className="h-5 w-48 rounded bg-line" />
      <div className="mt-6 h-10 rounded bg-header" />
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="mt-3 h-9 rounded bg-page" />
      ))}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div role="status" aria-label="Loading team" className="grid gap-5">
      <SkeletonCard rows={4} />
      <SkeletonCard rows={8} />
    </div>
  );
}
