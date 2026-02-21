"use client";

import { useState, useEffect } from "react";
import { X, Plus, Check, AlertCircle } from "lucide-react";
import type { ReferrerProfileSummary } from "@/modules/referrer/referrer.types";

interface ReferrerProfileFormProps {
  profile: ReferrerProfileSummary | null;
  companies: { id: string; name: string }[];
  onSubmit: (data: {
    companyId?: string;
    jobTitle: string;
    department?: string;
    linkedinUrl?: string;
    targetSkills: string[];
    minExperience?: number;
    maxExperience?: number;
    monthlyLimit?: number;
    notes?: string;
  }) => Promise<void>;
  onCancel?: () => void;
  isEditing?: boolean;
}

export function ReferrerProfileForm({
  profile,
  companies,
  onSubmit,
  onCancel,
  isEditing = false,
}: ReferrerProfileFormProps) {
  const [companyId, setCompanyId] = useState(profile?.companyId || "");
  const [jobTitle, setJobTitle] = useState(profile?.jobTitle || "");
  const [department, setDepartment] = useState(profile?.department || "");
  const [linkedinUrl, setLinkedinUrl] = useState(profile?.linkedinUrl || "");
  const [skillInput, setSkillInput] = useState("");
  const [targetSkills, setTargetSkills] = useState<string[]>(
    profile?.targetSkills || [],
  );
  const [minExperience, setMinExperience] = useState(
    profile?.minExperience?.toString() || "0",
  );
  const [maxExperience, setMaxExperience] = useState(
    profile?.maxExperience?.toString() || "10",
  );
  const [monthlyLimit, setMonthlyLimit] = useState(
    profile?.monthlyLimit?.toString() || "5",
  );
  const [notes, setNotes] = useState(profile?.notes || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleAddSkill = () => {
    const skill = skillInput.trim();
    if (skill && !targetSkills.includes(skill)) {
      setTargetSkills([...targetSkills, skill]);
      setSkillInput("");
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setTargetSkills(targetSkills.filter((s) => s !== skill));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddSkill();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!isEditing && !companyId) {
      setError("Please select a company");
      return;
    }

    if (!jobTitle.trim()) {
      setError("Job title is required");
      return;
    }

    if (targetSkills.length === 0) {
      setError("At least one target skill is required");
      return;
    }

    setIsSubmitting(true);

    try {
      await onSubmit({
        companyId: isEditing ? undefined : companyId,
        jobTitle: jobTitle.trim(),
        department: department.trim() || undefined,
        linkedinUrl: linkedinUrl.trim() || undefined,
        targetSkills,
        minExperience: parseInt(minExperience) || 0,
        maxExperience: parseInt(maxExperience) || 10,
        monthlyLimit: parseInt(monthlyLimit) || 5,
        notes: notes.trim() || undefined,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save profile");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 text-sm">
          <AlertCircle size={16} />
          {error}
        </div>
      )}

      {!isEditing && (
        <div>
          <label className="label-mono block mb-1.5">
            Company <span className="text-signal">*</span>
          </label>
          <select
            value={companyId}
            onChange={(e) => setCompanyId(e.target.value)}
            className="w-full px-3 py-2 border border-ash bg-paper text-sm focus:outline-none focus:border-graphite"
            required
          >
            <option value="">Select company</option>
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label className="label-mono block mb-1.5">
          Job Title <span className="text-signal">*</span>
        </label>
        <input
          type="text"
          value={jobTitle}
          onChange={(e) => setJobTitle(e.target.value)}
          placeholder="e.g. Senior Software Engineer"
          className="w-full px-3 py-2 border border-ash bg-paper text-sm focus:outline-none focus:border-graphite"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label-mono block mb-1.5">Department</label>
          <input
            type="text"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            placeholder="e.g. Engineering"
            className="w-full px-3 py-2 border border-ash bg-paper text-sm focus:outline-none focus:border-graphite"
          />
        </div>

        <div>
          <label className="label-mono block mb-1.5">LinkedIn URL</label>
          <input
            type="url"
            value={linkedinUrl}
            onChange={(e) => setLinkedinUrl(e.target.value)}
            placeholder="https://linkedin.com/in/..."
            className="w-full px-3 py-2 border border-ash bg-paper text-sm focus:outline-none focus:border-graphite"
          />
        </div>
      </div>

      <div>
        <label className="label-mono block mb-1.5">
          Target Skills <span className="text-signal">*</span>
        </label>
        <div className="flex gap-2 mb-2">
          <input
            type="text"
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="e.g. React, Python, ML"
            className="flex-1 px-3 py-2 border border-ash bg-paper text-sm focus:outline-none focus:border-graphite"
          />
          <button
            type="button"
            onClick={handleAddSkill}
            className="px-3 py-2 border border-ash text-graphite hover:bg-ash transition-colors"
          >
            <Plus size={16} />
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {targetSkills.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-mono bg-ash text-graphite"
            >
              {skill}
              <button
                type="button"
                onClick={() => handleRemoveSkill(skill)}
                className="text-graphite/50 hover:text-ink"
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="label-mono block mb-1.5">Min Years</label>
          <input
            type="number"
            min="0"
            max="50"
            value={minExperience}
            onChange={(e) => setMinExperience(e.target.value)}
            className="w-full px-3 py-2 border border-ash bg-paper text-sm focus:outline-none focus:border-graphite"
          />
        </div>

        <div>
          <label className="label-mono block mb-1.5">Max Years</label>
          <input
            type="number"
            min="0"
            max="50"
            value={maxExperience}
            onChange={(e) => setMaxExperience(e.target.value)}
            className="w-full px-3 py-2 border border-ash bg-paper text-sm focus:outline-none focus:border-graphite"
          />
        </div>

        <div>
          <label className="label-mono block mb-1.5">Monthly Limit</label>
          <input
            type="number"
            min="1"
            max="20"
            value={monthlyLimit}
            onChange={(e) => setMonthlyLimit(e.target.value)}
            className="w-full px-3 py-2 border border-ash bg-paper text-sm focus:outline-none focus:border-graphite"
          />
        </div>
      </div>

      <div>
        <label className="label-mono block mb-1.5">Notes</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Any additional notes about your referral criteria..."
          rows={3}
          className="w-full px-3 py-2 border border-ash bg-paper text-sm focus:outline-none focus:border-graphite resize-none"
        />
      </div>

      <div className="flex gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 px-4 py-2.5 border border-ash text-graphite text-sm font-semibold hover:bg-ash transition-colors"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex-1 px-4 py-2.5 bg-ink text-white text-sm font-semibold hover:bg-graphite transition-colors disabled:opacity-50"
        >
          {isSubmitting
            ? "Saving..."
            : isEditing
              ? "Update Profile"
              : "Submit for Verification"}
        </button>
      </div>
    </form>
  );
}
