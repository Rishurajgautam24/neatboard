"use client";

import { useState } from "react";
import { X } from "lucide-react";

interface AddApplicationFormProps {
  onClose: () => void;
  onSubmit: (data: {
    manualTitle: string;
    manualCompany: string;
    manualUrl?: string;
    appliedDate?: Date;
    notes?: string;
  }) => void;
}

export function AddApplicationForm({
  onClose,
  onSubmit,
}: AddApplicationFormProps) {
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [url, setUrl] = useState("");
  const [appliedDate, setAppliedDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !company) return;

    setIsSubmitting(true);
    await onSubmit({
      manualTitle: title,
      manualCompany: company,
      manualUrl: url || undefined,
      appliedDate: appliedDate ? new Date(appliedDate) : undefined,
      notes: notes || undefined,
    });
  };

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-96 bg-white border-l border-ash shadow-xl z-50 overflow-y-auto">
      <div className="sticky top-0 bg-white border-b border-ash px-4 py-3 flex items-center justify-between">
        <span className="label-mono">Add Application</span>
        <button
          onClick={onClose}
          className="p-1 text-graphite/50 hover:text-ink hover:bg-ash transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-4 space-y-4">
        <div>
          <label className="label-mono block mb-1.5">
            Job Title <span className="text-signal">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Senior Software Engineer"
            className="w-full px-3 py-2 border border-ash bg-paper text-sm focus:outline-none focus:border-graphite"
            required
          />
        </div>

        <div>
          <label className="label-mono block mb-1.5">
            Company <span className="text-signal">*</span>
          </label>
          <input
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="e.g. Stripe"
            className="w-full px-3 py-2 border border-ash bg-paper text-sm focus:outline-none focus:border-graphite"
            required
          />
        </div>

        <div>
          <label className="label-mono block mb-1.5">Job Posting URL</label>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://..."
            className="w-full px-3 py-2 border border-ash bg-paper text-sm focus:outline-none focus:border-graphite"
          />
        </div>

        <div>
          <label className="label-mono block mb-1.5">Applied Date</label>
          <input
            type="date"
            value={appliedDate}
            onChange={(e) => setAppliedDate(e.target.value)}
            className="w-full px-3 py-2 border border-ash bg-paper text-sm focus:outline-none focus:border-graphite"
          />
        </div>

        <div>
          <label className="label-mono block mb-1.5">Notes</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any notes about this application..."
            rows={3}
            className="w-full px-3 py-2 border border-ash bg-paper text-sm focus:outline-none focus:border-graphite resize-none"
          />
        </div>

        <div className="pt-4 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2.5 border border-ash text-graphite text-sm font-semibold hover:bg-ash transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting || !title || !company}
            className="flex-1 px-4 py-2.5 bg-ink text-white text-sm font-semibold hover:bg-graphite transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Adding..." : "Add"}
          </button>
        </div>
      </form>
    </div>
  );
}
