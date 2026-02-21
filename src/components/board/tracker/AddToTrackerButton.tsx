"use client";

import { useState } from "react";
import { ListTodo, Check } from "lucide-react";
import { useRouter } from "next/navigation";

interface AddToTrackerButtonProps {
  jobId: string;
  initialTracked?: boolean;
}

export function AddToTrackerButton({
  jobId,
  initialTracked = false,
}: AddToTrackerButtonProps) {
  const [tracked, setTracked] = useState(initialTracked);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleAdd = async () => {
    setIsLoading(true);

    try {
      const response = await fetch("/api/board/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId }),
      });

      if (response.ok) {
        setTracked(true);
        router.refresh();
      } else if (response.status === 401) {
        window.location.href = `/login?redirect=/board/jobs/${jobId}`;
      } else if (response.status === 409) {
        setTracked(true);
      }
    } catch (error) {
      console.error("Failed to add to tracker:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (tracked) {
    return (
      <span className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 text-xs font-mono uppercase tracking-widest bg-signal/10 text-signal border border-signal/20">
        <Check size={14} />
        <span className="hidden sm:inline">Tracked</span>
      </span>
    );
  }

  return (
    <button
      onClick={handleAdd}
      disabled={isLoading}
      className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 text-xs font-mono uppercase tracking-widest text-graphite border border-ash hover:border-graphite/30 hover:bg-ash/30 transition-colors disabled:opacity-50"
    >
      <ListTodo size={14} />
      <span className="hidden sm:inline">
        {isLoading ? "Adding..." : "Track"}
      </span>
    </button>
  );
}
