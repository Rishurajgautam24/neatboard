"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Search,
  MapPin,
  X,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

const locationTypes = [
  { value: "REMOTE", label: "Remote" },
  { value: "HYBRID", label: "Hybrid" },
  { value: "ONSITE", label: "On-site" },
];

const employmentTypes = [
  { value: "FULL_TIME", label: "Full-time" },
  { value: "PART_TIME", label: "Part-time" },
  { value: "CONTRACT", label: "Contract" },
  { value: "INTERNSHIP", label: "Internship" },
  { value: "FREELANCE", label: "Freelance" },
];

const experienceLevels = [
  { value: "ENTRY", label: "Entry" },
  { value: "MID", label: "Mid" },
  { value: "SENIOR", label: "Senior" },
  { value: "LEAD", label: "Lead" },
  { value: "EXECUTIVE", label: "Executive" },
];

interface JobFiltersProps {
  companies: { id: string; name: string }[];
}

export function JobFilters({ companies }: JobFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [showFilters, setShowFilters] = useState(false);
  const [searchValue, setSearchValue] = useState(searchParams.get("q") || "");

  const location = searchParams.get("location") || "";
  const locationType = searchParams.get("locationType") || "";
  const employmentType = searchParams.get("employmentType") || "";
  const experienceLevel = searchParams.get("experienceLevel") || "";
  const companyId = searchParams.get("companyId") || "";

  const activeFiltersCount = [
    locationType,
    employmentType,
    experienceLevel,
    companyId,
    location,
  ].filter(Boolean).length;

  // Debounced search
  const debouncedSearch = useCallback(
    debounce((value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set("q", value);
      } else {
        params.delete("q");
      }
      params.set("page", "1");
      router.push(`/board/jobs?${params.toString()}`);
    }, 300),
    [searchParams, router],
  );

  useEffect(() => {
    return () => {
      debouncedSearch.cancel();
    };
  }, [debouncedSearch]);

  const updateFilters = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.set("page", "1");
    router.push(`/board/jobs?${params.toString()}`);
  };

  const clearAllFilters = () => {
    setSearchValue("");
    router.push("/board/jobs");
  };

  const getCompanyName = (id: string) => {
    return companies.find((c) => c.id === id)?.name || "";
  };

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* Search Bar */}
      <div className="flex gap-2 sm:gap-3">
        <div className="flex-1 relative">
          <Search
            size={16}
            className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-graphite/50"
          />
          <input
            type="text"
            placeholder="Search jobs..."
            value={searchValue}
            onChange={(e) => {
              setSearchValue(e.target.value);
              debouncedSearch(e.target.value);
            }}
            className="w-full pl-9 sm:pl-11 pr-3 sm:pr-4 py-2.5 sm:py-3 text-sm bg-white border border-ash text-ink placeholder:text-graphite/50 focus:outline-none focus:border-graphite/30 transition-colors"
          />
        </div>

        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2.5 sm:py-3 border transition-colors ${
            showFilters || activeFiltersCount > 0
              ? "bg-ink text-white border-ink"
              : "bg-white border-ash text-graphite hover:border-graphite/30"
          }`}
        >
          <SlidersHorizontal size={16} className="shrink-0" />
          <span className="text-[10px] sm:text-xs font-mono uppercase tracking-widest hidden sm:inline">
            Filters
          </span>
          {activeFiltersCount > 0 && (
            <span className="px-1.5 py-0.5 text-[10px] bg-signal text-white">
              {activeFiltersCount}
            </span>
          )}
        </button>
      </div>

      {/* Active Filter Chips */}
      {activeFiltersCount > 0 && !showFilters && (
        <div className="flex flex-wrap gap-1.5 sm:gap-2">
          {location && (
            <FilterChip
              label={`Location: ${location}`}
              onRemove={() => updateFilters("location", "")}
            />
          )}
          {locationType && (
            <FilterChip
              label={
                locationTypes.find((l) => l.value === locationType)?.label || ""
              }
              onRemove={() => updateFilters("locationType", "")}
            />
          )}
          {employmentType && (
            <FilterChip
              label={
                employmentTypes.find((e) => e.value === employmentType)
                  ?.label || ""
              }
              onRemove={() => updateFilters("employmentType", "")}
            />
          )}
          {experienceLevel && (
            <FilterChip
              label={
                experienceLevels.find((e) => e.value === experienceLevel)
                  ?.label || ""
              }
              onRemove={() => updateFilters("experienceLevel", "")}
            />
          )}
          {companyId && (
            <FilterChip
              label={getCompanyName(companyId)}
              onRemove={() => updateFilters("companyId", "")}
            />
          )}
          <button
            onClick={clearAllFilters}
            className="text-[10px] sm:text-xs text-graphite hover:text-ink underline transition-colors px-1"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Filter Panel */}
      {showFilters && (
        <div className="bg-white border border-ash p-4 sm:p-6 space-y-4 sm:space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {/* Location */}
            <div>
              <label className="label-mono text-[10px] sm:text-xs block mb-1.5 sm:mb-2">
                Location
              </label>
              <div className="relative">
                <MapPin
                  size={12}
                  className="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 text-graphite/50"
                />
                <input
                  type="text"
                  placeholder="City or country"
                  defaultValue={location}
                  onBlur={(e) => updateFilters("location", e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      updateFilters(
                        "location",
                        (e.target as HTMLInputElement).value,
                      );
                    }
                  }}
                  className="w-full pl-8 sm:pl-9 pr-2 sm:pr-3 py-2 border border-ash text-xs sm:text-sm text-ink placeholder:text-graphite/50 focus:outline-none focus:border-graphite/30"
                />
              </div>
            </div>

            {/* Location Type */}
            <div>
              <label className="label-mono text-[10px] sm:text-xs block mb-1.5 sm:mb-2">
                Work Type
              </label>
              <select
                value={locationType}
                onChange={(e) => updateFilters("locationType", e.target.value)}
                className="w-full px-2.5 sm:px-3 py-2 border border-ash text-xs sm:text-sm text-ink bg-white focus:outline-none focus:border-graphite/30"
              >
                <option value="">All</option>
                {locationTypes.map((lt) => (
                  <option key={lt.value} value={lt.value}>
                    {lt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Employment Type */}
            <div>
              <label className="label-mono text-[10px] sm:text-xs block mb-1.5 sm:mb-2">
                Job Type
              </label>
              <select
                value={employmentType}
                onChange={(e) =>
                  updateFilters("employmentType", e.target.value)
                }
                className="w-full px-2.5 sm:px-3 py-2 border border-ash text-xs sm:text-sm text-ink bg-white focus:outline-none focus:border-graphite/30"
              >
                <option value="">All</option>
                {employmentTypes.map((et) => (
                  <option key={et.value} value={et.value}>
                    {et.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Experience Level */}
            <div>
              <label className="label-mono text-[10px] sm:text-xs block mb-1.5 sm:mb-2">
                Experience
              </label>
              <select
                value={experienceLevel}
                onChange={(e) =>
                  updateFilters("experienceLevel", e.target.value)
                }
                className="w-full px-2.5 sm:px-3 py-2 border border-ash text-xs sm:text-sm text-ink bg-white focus:outline-none focus:border-graphite/30"
              >
                <option value="">All</option>
                {experienceLevels.map((el) => (
                  <option key={el.value} value={el.value}>
                    {el.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Company Filter */}
          <div>
            <label className="label-mono text-[10px] sm:text-xs block mb-1.5 sm:mb-2">
              Company
            </label>
            <select
              value={companyId}
              onChange={(e) => updateFilters("companyId", e.target.value)}
              className="w-full sm:w-1/2 px-2.5 sm:px-3 py-2 border border-ash text-xs sm:text-sm text-ink bg-white focus:outline-none focus:border-graphite/30"
            >
              <option value="">All companies</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Clear Filters */}
          {activeFiltersCount > 0 && (
            <div className="pt-3 sm:pt-4 border-t border-ash">
              <button
                onClick={clearAllFilters}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-graphite hover:text-ink transition-colors"
              >
                <X size={12} />
                Clear all filters
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function FilterChip({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <span className="inline-flex items-center gap-1 px-2 sm:px-3 py-1 sm:py-1.5 bg-ash/50 text-ink text-[10px] sm:text-xs">
      <span className="truncate max-w-[100px] sm:max-w-none">{label}</span>
      <button
        onClick={onRemove}
        className="text-graphite hover:text-ink transition-colors shrink-0"
      >
        <X size={12} />
      </button>
    </span>
  );
}

function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number,
): ((...args: Parameters<T>) => void) & { cancel: () => void } {
  let timeout: NodeJS.Timeout | null = null;

  const debounced = (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };

  debounced.cancel = () => {
    if (timeout) clearTimeout(timeout);
  };

  return debounced;
}
