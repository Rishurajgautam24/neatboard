"use client";

import { useState } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";

interface SaveJobButtonProps {
  jobId: string;
  initialSaved: boolean;
}

export function SaveJobButton({ jobId, initialSaved }: SaveJobButtonProps) {
  const [saved, setSaved] = useState(initialSaved);
  const [isLoading, setIsLoading] = useState(false);

  const handleToggle = async () => {
    setIsLoading(true);

    try {
      const method = saved ? "DELETE" : "POST";
      const response = await fetch(`/api/board/jobs/${jobId}/save`, {
        method,
      });

      if (response.ok) {
        setSaved(!saved);
      } else if (response.status === 401) {
        window.location.href = `/login?redirect=/board/jobs/${jobId}`;
      }
    } catch (error) {
      console.error("Failed to toggle save:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (saved) {
    return (
      <button
        onClick={handleToggle}
        disabled={isLoading}
        className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 text-xs font-mono uppercase tracking-widest bg-signal/10 text-signal border border-signal/20 hover:bg-signal/20 transition-colors disabled:opacity-50"
      >
        <BookmarkCheck size={14} />
        <span className="hidden sm:inline">Saved</span>
      </button>
    );
  }

  return (
    <button
      onClick={handleToggle}
      disabled={isLoading}
      className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 text-xs font-mono uppercase tracking-widest text-graphite border border-ash hover:border-graphite/30 hover:bg-ash/30 transition-colors disabled:opacity-50"
    >
      <Bookmark size={14} />
      <span className="hidden sm:inline">Save</span>
    </button>
  );
}
