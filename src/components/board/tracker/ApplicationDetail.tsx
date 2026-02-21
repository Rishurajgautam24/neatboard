"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  X,
  Calendar,
  Clock,
  FileText,
  Building2,
  ExternalLink,
  Trash2,
} from "lucide-react";
import type {
  ApplicationSummary,
  ApplicationStage,
  StageHistoryEntry,
} from "@/modules/application/application.types";

const STAGE_OPTIONS: { value: ApplicationStage; label: string }[] = [
  { value: "APPLIED", label: "Applied" },
  { value: "PHONE_SCREEN", label: "Phone Screen" },
  { value: "INTERVIEW", label: "Interview" },
  { value: "OFFER", label: "Offer" },
  { value: "REJECTED", label: "Rejected" },
  { value: "WITHDRAWN", label: "Withdrawn" },
];

interface ApplicationDetailProps {
  application: ApplicationSummary;
  onClose: () => void;
  onUpdate: (
    appId: string,
    data: {
      stage?: ApplicationStage;
      notes?: string;
      followUpDate?: Date | null;
    },
  ) => void;
  onDelete: (appId: string) => void;
}

export function ApplicationDetail({
  application,
  onClose,
  onUpdate,
  onDelete,
}: ApplicationDetailProps) {
  const [notes, setNotes] = useState(application.notes || "");
  const [followUpDate, setFollowUpDate] = useState(
    application.followUpDate
      ? new Date(application.followUpDate).toISOString().split("T")[0]
      : "",
  );
  const [history, setHistory] = useState<StageHistoryEntry[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetch(`/api/board/applications/${application.id}/history`)
      .then((res) => res.json())
      .then((data) => setHistory(data.history || []));
  }, [application.id]);

  const debouncedSave = useCallback(
    debounce((value: string) => {
      onUpdate(application.id, { notes: value });
    }, 2000),
    [application.id, onUpdate],
  );

  const handleNotesChange = (value: string) => {
    setNotes(value);
    debouncedSave(value);
  };

  const handleFollowUpChange = (value: string) => {
    setFollowUpDate(value);
    onUpdate(application.id, { followUpDate: value ? new Date(value) : null });
  };

  const handleStageChange = (stage: ApplicationStage) => {
    onUpdate(application.id, { stage });
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this application?")) return;
    setIsDeleting(true);
    await onDelete(application.id);
    onClose();
  };

  const title = application.job?.title || application.manualTitle || "Untitled";
  const company =
    application.job?.company.name ||
    application.manualCompany ||
    "Unknown Company";
  const jobUrl = application.job
    ? `/board/jobs/${application.job.id}`
    : application.manualUrl;

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-96 bg-white border-l border-ash shadow-xl z-50 overflow-y-auto">
      <div className="sticky top-0 bg-white border-b border-ash px-4 py-3 flex items-center justify-between">
        <span className="label-mono">Details</span>
        <button
          onClick={onClose}
          className="p-1 text-graphite/50 hover:text-ink hover:bg-ash transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      <div className="p-4 space-y-5">
        <div>
          <h3 className="font-display text-lg font-bold text-ink">{title}</h3>
          <div className="flex items-center gap-2 mt-1">
            <Building2 size={14} className="text-graphite/50" />
            <span className="text-sm text-graphite">{company}</span>
          </div>
          {jobUrl && (
            <a
              href={jobUrl}
              target={application.manualUrl ? "_blank" : undefined}
              rel={application.manualUrl ? "noopener noreferrer" : undefined}
              className="inline-flex items-center gap-1 text-sm text-signal hover:underline mt-2"
            >
              View job {application.manualUrl && <ExternalLink size={12} />}
            </a>
          )}
        </div>

        <div>
          <label className="label-mono block mb-1.5">Stage</label>
          <select
            value={application.stage}
            onChange={(e) =>
              handleStageChange(e.target.value as ApplicationStage)
            }
            className="w-full px-3 py-2 border border-ash bg-paper text-sm focus:outline-none focus:border-graphite"
          >
            {STAGE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label-mono block mb-1.5">Applied Date</label>
          <div className="flex items-center gap-2 text-sm text-graphite">
            <Calendar size={14} className="text-graphite/50" />
            {new Date(application.appliedDate).toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </div>
        </div>

        <div>
          <label className="label-mono block mb-1.5">Follow-up Date</label>
          <input
            type="date"
            value={followUpDate}
            onChange={(e) => handleFollowUpChange(e.target.value)}
            className="w-full px-3 py-2 border border-ash bg-paper text-sm focus:outline-none focus:border-graphite"
          />
        </div>

        <div>
          <label className="label-mono block mb-1.5">Notes</label>
          <textarea
            value={notes}
            onChange={(e) => handleNotesChange(e.target.value)}
            placeholder="Add notes about this application..."
            rows={4}
            className="w-full px-3 py-2 border border-ash bg-paper text-sm focus:outline-none focus:border-graphite resize-none"
          />
          <p className="text-[10px] font-mono text-graphite/50 mt-1 uppercase tracking-widest">
            Auto-saves after 2 seconds
          </p>
        </div>

        <div>
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="flex items-center gap-2 text-sm text-graphite hover:text-ink transition-colors"
          >
            <Clock size={14} />
            Stage History ({history.length})
          </button>
          {showHistory && history.length > 0 && (
            <div className="mt-2 space-y-2 border border-ash bg-paper p-3">
              {history.map((entry) => (
                <div key={entry.id} className="text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-graphite/50">
                      {entry.fromStage || "New"}
                    </span>
                    <span className="text-ash">→</span>
                    <span className="font-medium text-ink">
                      {entry.toStage}
                    </span>
                  </div>
                  <div className="text-graphite/50 mt-0.5 font-mono">
                    {new Date(entry.changedAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-ash">
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="flex items-center gap-2 text-sm text-red-600 hover:text-red-700"
          >
            <Trash2 size={14} />
            Delete Application
          </button>
        </div>
      </div>
    </div>
  );
}

function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number,
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}
