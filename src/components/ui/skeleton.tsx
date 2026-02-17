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

export { Skeleton, SkeletonCard };
