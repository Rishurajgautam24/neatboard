"use client";

import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import { ApplicationKanban } from "@/components/board/tracker/ApplicationKanban";
import { ApplicationDetail } from "@/components/board/tracker/ApplicationDetail";
import { AddApplicationForm } from "@/components/board/tracker/AddApplicationForm";
import type {
  ApplicationSummary,
  ApplicationStage,
  StageCounts,
} from "@/modules/application/application.types";

export default function TrackerPage() {
  const [applications, setApplications] = useState<ApplicationSummary[]>([]);
  const [counts, setCounts] = useState<StageCounts>({
    APPLIED: 0,
    PHONE_SCREEN: 0,
    INTERVIEW: 0,
    OFFER: 0,
    REJECTED: 0,
    WITHDRAWN: 0,
  });
  const [selectedApp, setSelectedApp] = useState<ApplicationSummary | null>(
    null,
  );
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchApplications = async () => {
    try {
      const res = await fetch("/api/board/applications");
      const data = await res.json();
      setApplications(data.applications);
      setCounts(data.counts);
    } catch (error) {
      console.error("Failed to fetch applications:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleStageChange = async (
    appId: string,
    newStage: ApplicationStage,
  ) => {
    try {
      await fetch(`/api/board/applications/${appId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage: newStage }),
      });
      fetchApplications();
    } catch (error) {
      console.error("Failed to update stage:", error);
    }
  };

  const handleUpdate = async (
    appId: string,
    data: {
      stage?: ApplicationStage;
      notes?: string;
      followUpDate?: Date | null;
    },
  ) => {
    try {
      await fetch(`/api/board/applications/${appId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      fetchApplications();
    } catch (error) {
      console.error("Failed to update application:", error);
    }
  };

  const handleDelete = async (appId: string) => {
    try {
      await fetch(`/api/board/applications/${appId}`, { method: "DELETE" });
      fetchApplications();
    } catch (error) {
      console.error("Failed to delete application:", error);
    }
  };

  const handleAddApplication = async (data: any) => {
    try {
      await fetch("/api/board/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      setShowAddForm(false);
      fetchApplications();
    } catch (error) {
      console.error("Failed to add application:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-graphite font-mono uppercase tracking-widest text-xs">
          Loading...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-4 mb-1">
            <span className="label-mono">APPLICATION TRACKER</span>
            <div className="flex-1 h-px bg-ash" />
          </div>
          <p className="text-graphite text-sm">
            Track your job applications from applied to offer
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-ink text-white text-sm font-semibold hover:bg-graphite transition-colors"
        >
          <Plus size={16} />
          <span className="hidden sm:inline">Add Application</span>
          <span className="sm:hidden">Add</span>
        </button>
      </div>

      {applications.length === 0 ? (
        <div className="border border-ash bg-white p-8 sm:p-12 text-center">
          <p className="text-graphite">No applications tracked yet.</p>
          <p className="text-graphite/60 text-sm mt-1">
            Add applications manually or from job listings to start tracking.
          </p>
          <button
            onClick={() => setShowAddForm(true)}
            className="inline-flex items-center justify-center gap-1.5 mt-6 px-5 py-2.5 bg-ink text-white text-sm font-semibold hover:bg-graphite transition-colors"
          >
            <Plus size={16} />
            Add Your First Application
          </button>
        </div>
      ) : (
        <ApplicationKanban
          applications={applications}
          counts={counts}
          onStageChange={handleStageChange}
          onSelect={setSelectedApp}
        />
      )}

      {selectedApp && (
        <>
          <div
            className="fixed inset-0 bg-black/20 z-40"
            onClick={() => setSelectedApp(null)}
          />
          <ApplicationDetail
            application={selectedApp}
            onClose={() => setSelectedApp(null)}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
          />
        </>
      )}

      {showAddForm && (
        <>
          <div
            className="fixed inset-0 bg-black/20 z-40"
            onClick={() => setShowAddForm(false)}
          />
          <AddApplicationForm
            onClose={() => setShowAddForm(false)}
            onSubmit={handleAddApplication}
          />
        </>
      )}
    </div>
  );
}
