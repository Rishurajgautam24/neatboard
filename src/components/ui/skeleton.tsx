import { clsx } from "clsx";

interface SkeletonProps {
  className?: string;
  lines?: number;
}

function Skeleton({ className, lines = 1 }: SkeletonProps) {
  return (
    <div className={clsx("space-y-3", className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="h-4 bg-ash/60 animate-pulse rounded-[2px]"
          style={{
            width: i === lines - 1 && lines > 1 ? "60%" : "100%",
            animationDelay: `${i * 150}ms`,
          }}
        />
      ))}
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="border border-ash p-6 space-y-4">
      <Skeleton className="w-3/5" />
      <Skeleton lines={2} />
      <div className="flex gap-3 pt-2">
        <div className="h-8 w-16 bg-ash/60 animate-pulse rounded-[2px]" />
        <div className="h-8 w-16 bg-ash/60 animate-pulse rounded-[2px]" />
      </div>
    </div>
  );
}

function SkeletonList({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

function SkeletonTable({
  rows = 5,
  cols = 4,
}: {
  rows?: number;
  cols?: number;
}) {
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        {Array.from({ length: cols }).map((_, i) => (
          <div
            key={i}
            className="h-4 flex-1 bg-ash/60 animate-pulse rounded-[2px]"
          />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-2">
          {Array.from({ length: cols }).map((_, j) => (
            <div
              key={j}
              className="h-10 flex-1 bg-ash/40 animate-pulse rounded-[2px]"
            />
          ))}
        </div>
      ))}
    </div>
  );
}

function SkeletonProfile() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-ash/60 animate-pulse" />
        <div>
          <div className="h-6 w-32 bg-ash/60 animate-pulse rounded-[2px] mb-2" />
          <div className="h-4 w-24 bg-ash/60 animate-pulse rounded-[2px]" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="h-20 bg-ash/40 animate-pulse rounded-[2px]" />
        <div className="h-20 bg-ash/40 animate-pulse rounded-[2px]" />
      </div>
      <Skeleton lines={3} />
    </div>
  );
}

function SkeletonJobCard() {
  return (
    <div className="border border-ash p-4 space-y-3">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="h-5 w-3/4 bg-ash/60 animate-pulse rounded-[2px] mb-2" />
          <div className="h-4 w-1/2 bg-ash/60 animate-pulse rounded-[2px]" />
        </div>
        <div className="h-8 w-20 bg-ash/60 animate-pulse rounded-[2px]" />
      </div>
      <div className="flex gap-2">
        <div className="h-6 w-16 bg-ash/60 animate-pulse rounded-full" />
        <div className="h-6 w-20 bg-ash/60 animate-pulse rounded-full" />
      </div>
    </div>
  );
}

export {
  Skeleton,
  SkeletonCard,
  SkeletonList,
  SkeletonTable,
  SkeletonProfile,
  SkeletonJobCard,
};
