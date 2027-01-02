export function Skeleton({
  className = "h-4 w-full rounded-lg bg-white/[0.04] skeleton-shimmer",
}) {
  return <div aria-hidden="true" className={className} />;
}

/**
 * CardSkeleton - Grid of cards for Projects, Certificates, Blogs, Experience
 * Never use table skeletons where cards belong
 */
export function CardSkeleton({ count = 3 }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-2xl border border-white/[0.08] bg-[#0d1429]/55 p-4 backdrop-blur-md"
        >
          <Skeleton className="mb-3 h-24 w-full rounded-xl bg-white/[0.05]" />
          <Skeleton className="mb-1 h-4 w-2/3 rounded-md bg-white/[0.05]" />
          <Skeleton className="mb-1 h-3 w-full rounded-md bg-white/[0.05]" />
          <Skeleton className="mb-2 h-3 w-3/4 rounded-md bg-white/[0.05]" />
          <div className="flex gap-1.5">
            <Skeleton className="h-4 w-14 rounded bg-white/[0.05]" />
            <Skeleton className="h-4 w-18 rounded bg-white/[0.05]" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * TableSkeleton - For actual tabular data (admin tables, etc.)
 * Use only when data is actually in table format
 */
export function TableSkeleton({ rows = 5, columns = 4 }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0d1429]/55 backdrop-blur-md">
      <div className="space-y-3 p-5">
        {Array.from({ length: rows }).map((_, rowIdx) => (
          <div
            key={rowIdx}
            className="grid gap-3"
            style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: columns }).map((__, colIdx) => (
              <Skeleton key={colIdx} className="h-6 w-full rounded-md bg-white/[0.05]" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * HeroSkeleton - For detail pages (hero image + body blocks)
 */
export function HeroSkeleton() {
  return (
    <div className="mb-6 rounded-2xl bg-[#0d1429]/55 p-6 sm:p-8">
      <Skeleton className="mb-4 h-48 w-full rounded-xl bg-white/[0.05]" />
      <Skeleton className="mb-3 h-24 w-3/4 rounded-md bg-white/[0.05]" />
      <Skeleton className="mb-2 h-16 w-full rounded-md bg-white/[0.05]" />
      <Skeleton className="mb-1 h-14 w-2/3 rounded-md bg-white/[0.05]" />
      <Skeleton className="mb-1 h-12 w-1/2 rounded-md bg-white/[0.05]" />
      <Skeleton className="h-10 w-3/4 rounded-md bg-white/[0.05]" />
    </div>
  );
}

/**
 * TimelineSkeleton - For About page milestones/timeline
 */
export function TimelineSkeleton({ milestones = 3 }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: milestones }).map((_, idx) => (
        <div key={idx} className="flex items-start gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.04]">
            <Skeleton className="h-6 w-6 rounded bg-white/[0.05]" />
          </div>
          <div className="min-w-0 flex-1">
            <Skeleton className="mb-1 h-6 w-2/3 rounded-md bg-white/[0.05]" />
            <Skeleton className="h-5 w-3/4 rounded-md bg-white/[0.05]" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * KPIChartSkeleton - For Admin Overview page
 */
export function KPIChartSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-xl border border-white/[0.08] bg-[#0d1429]/55 p-4 pb-6 backdrop-blur-md"
        >
          <Skeleton className="mb-3 h-6 w-3/4 rounded-md bg-white/[0.05]" />
          <Skeleton className="mb-2 h-8 w-full rounded-md bg-white/[0.05]" />
          <Skeleton className="h-6 w-2/3 rounded-md bg-white/[0.05]" />
        </div>
      ))}
    </div>
  );
}

/**
 * FormSectionSkeleton - For Settings and forms
 */
export function FormSectionSkeleton({ rows = 3 }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="space-y-2">
          <Skeleton className="h-6 w-2/3 rounded-md bg-white/[0.05]" />
          <Skeleton className="h-5 w-1/2 rounded-md bg-white/[0.05]" />
          <Skeleton className="h-4 w-3/4 rounded-md bg-white/[0.05]" />
        </div>
      ))}
    </div>
  );
}

export default Skeleton;