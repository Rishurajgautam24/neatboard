"use client";

import { useState } from "react";
import {
  ApplicationSummary,
  ApplicationStage,
  StageCounts,
} from "@/modules/application/application.types";

const STAGES: { key: ApplicationStage; label: string; color: string }[] = [
  {
    key: "APPLIED",
    label: "Applied",
    color: "bg-blue-50 text-blue-700 border-blue-200",
  },
  {
    key: "PHONE_SCREEN",
    label: "Phone",
    color: "bg-yellow-50 text-yellow-700 border-yellow-200",
  },
  {
    key: "INTERVIEW",
    label: "Interview",
    color: "bg-purple-50 text-purple-700 border-purple-200",
  },
  {
    key: "OFFER",
    label: "Offer",
    color: "bg-green-50 text-green-700 border-green-200",
  },
  {
    key: "REJECTED",
    label: "Rejected",
    color: "bg-red-50 text-red-700 border-red-200",
  },
  {
    key: "WITHDRAWN",
    label: "Withdrawn",
    color: "bg-ash text-graphite border-ash",
  },
];

interface ApplicationKanbanProps {
  applications: ApplicationSummary[];
  counts: StageCounts;
  onStageChange: (appId: string, newStage: ApplicationStage) => void;
  onSelect: (app: ApplicationSummary) => void;
}

export function ApplicationKanban({
  applications,
  counts,
  onStageChange,
  onSelect,
}: ApplicationKanbanProps) {
  return (
    <div className="flex gap-3 sm:gap-4 overflow-x-auto pb-4 -mx-3 sm:mx-0 px-3 sm:px-0">
      {STAGES.map((stage) => (
        <StageColumn
          key={stage.key}
          stage={stage}
          applications={applications.filter((a) => a.stage === stage.key)}
          count={counts[stage.key]}
          onStageChange={onStageChange}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}

interface StageColumnProps {
  stage: { key: ApplicationStage; label: string; color: string };
  applications: ApplicationSummary[];
  count: number;
  onStageChange: (appId: string, newStage: ApplicationStage) => void;
  onSelect: (app: ApplicationSummary) => void;
}

function StageColumn({
  stage,
  applications,
  count,
  onStageChange,
  onSelect,
}: StageColumnProps) {
  const [dragOver, setDragOver] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const appId = e.dataTransfer.getData("applicationId");
    if (appId) {
      onStageChange(appId, stage.key);
    }
  };

  return (
    <div
      className={`flex-shrink-0 w-64 sm:w-72 border ${
        dragOver ? "border-signal bg-signal/5" : "border-ash bg-white"
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className={`px-3 py-2 border-b border-ash ${stage.color}`}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono uppercase tracking-widest">
            {stage.label}
          </span>
          <span className="text-xs font-mono px-1.5 py-0.5 bg-white/50">
            {count}
          </span>
        </div>
      </div>
      <div className="p-2 space-y-2 min-h-[150px] sm:min-h-[200px]">
        {applications.map((app) => (
          <ApplicationCard
            key={app.id}
            application={app}
            onClick={() => onSelect(app)}
          />
        ))}
        {applications.length === 0 && (
          <div className="text-center text-graphite/50 text-xs py-8 font-mono uppercase tracking-widest">
            Empty
          </div>
        )}
      </div>
    </div>
  );
}

interface ApplicationCardProps {
  application: ApplicationSummary;
  onClick: () => void;
}

function ApplicationCard({ application, onClick }: ApplicationCardProps) {
  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData("applicationId", application.id);
  };

  const title = application.job?.title || application.manualTitle || "Untitled";
  const company =
    application.job?.company.name ||
    application.manualCompany ||
    "Unknown Company";

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onClick={onClick}
      className="bg-paper border border-ash p-2.5 sm:p-3 cursor-pointer hover:border-graphite/30 hover:shadow-sm transition-all active:scale-[0.98]"
    >
      <h4 className="font-display text-sm font-bold text-ink truncate">
        {title}
      </h4>
      <p className="text-xs text-graphite mt-0.5 truncate">{company}</p>
      <div className="flex items-center justify-between mt-2">
        <span className="text-[10px] font-mono text-graphite/50">
          {new Date(application.appliedDate).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          })}
        </span>
        {application.followUpDate && (
          <span className="text-[10px] font-mono text-signal">
            Follow up{" "}
            {new Date(application.followUpDate).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })}
          </span>
        )}
      </div>
    </div>
  );
}
