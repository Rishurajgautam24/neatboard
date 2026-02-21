import { Suspense } from "react";
import { JobFilters } from "./JobFilters";

interface JobFiltersWrapperProps {
  companies: { id: string; name: string }[];
}

export function JobFiltersWrapper({ companies }: JobFiltersWrapperProps) {
  return (
    <Suspense
      fallback={
        <div className="flex gap-3">
          <div className="flex-1 h-12 bg-white border border-ash animate-pulse" />
          <div className="w-24 h-12 bg-white border border-ash animate-pulse" />
        </div>
      }
    >
      <JobFilters companies={companies} />
    </Suspense>
  );
}
