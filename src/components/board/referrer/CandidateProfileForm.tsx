"use client";

import { useState } from "react";
import { X, Plus, AlertCircle, Check } from "lucide-react";
import type { CandidateProfileSummary } from "@/modules/candidate/candidate.types";

interface CandidateProfileFormProps {
  profile: CandidateProfileSummary | null;
  onSubmit: (data: {
    targetCompanies: string[];
    targetRoles: string[];
    skills: string[];
    yearsExperience: number;
    location?: string;
    resumeUrl?: string;
    notifyMatches?: boolean;
    notifyFrequency?: string;
  }) => Promise<void>;
}

export function CandidateProfileForm({
  profile,
  onSubmit,
}: CandidateProfileFormProps) {
  const [targetCompanies, setTargetCompanies] = useState<string[]>(
    profile?.targetCompanies || [],
  );
  const [targetRoles, setTargetRoles] = useState<string[]>(
    profile?.targetRoles || [],
  );
  const [skills, setSkills] = useState<string[]>(profile?.skills || []);
  const [yearsExperience, setYearsExperience] = useState(
    profile?.yearsExperience?.toString() || "0",
  );
  const [location, setLocation] = useState(profile?.location || "");
  const [resumeUrl, setResumeUrl] = useState(profile?.resumeUrl || "");
  const [notifyMatches, setNotifyMatches] = useState(
    profile?.notifyMatches ?? true,
  );
  const [notifyFrequency, setNotifyFrequency] = useState(
    profile?.notifyFrequency || "WEEKLY",
  );

  const [companyInput, setCompanyInput] = useState("");
  const [roleInput, setRoleInput] = useState("");
  const [skillInput, setSkillInput] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const addToList = (
    input: string,
    list: string[],
    setList: (v: string[]) => void,
    setInput: (v: string) => void,
  ) => {
    const value = input.trim();
    if (value && !list.includes(value)) {
      setList([...list, value]);
      setInput("");
    }
  };

  const removeFromList = (
    item: string,
    list: string[],
    setList: (v: string[]) => void,
  ) => {
    setList(list.filter((i) => i !== item));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (skills.length === 0) {
      setError("At least one skill is required");
      return;
    }

    setIsSubmitting(true);

    try {
      await onSubmit({
        targetCompanies,
        targetRoles,
        skills,
        yearsExperience: parseInt(yearsExperience) || 0,
        location: location.trim() || undefined,
        resumeUrl: resumeUrl.trim() || undefined,
        notifyMatches,
        notifyFrequency,
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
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

      {success && (
        <div className="flex items-center gap-2 p-3 bg-green-50 text-green-700 text-sm">
          <Check size={16} />
          Profile saved successfully!
        </div>
      )}

      <div>
        <label className="label-mono block mb-1.5">
          Skills <span className="text-signal">*</span>
        </label>
        <p className="text-xs text-graphite/60 mb-2">
          Add skills you have and want to be matched with referrers
        </p>
        <div className="flex gap-2 mb-2">
          <input
            type="text"
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addToList(skillInput, skills, setSkills, setSkillInput);
              }
            }}
            placeholder="e.g. React, Python, SQL"
            className="flex-1 px-3 py-2 border border-ash bg-paper text-sm focus:outline-none focus:border-graphite"
          />
          <button
            type="button"
            onClick={() =>
              addToList(skillInput, skills, setSkills, setSkillInput)
            }
            className="px-3 py-2 border border-ash text-graphite hover:bg-ash transition-colors"
          >
            <Plus size={16} />
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {skills.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-mono bg-ash text-graphite"
            >
              {skill}
              <button
                type="button"
                onClick={() => removeFromList(skill, skills, setSkills)}
                className="text-graphite/50 hover:text-ink"
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label-mono block mb-1.5">Years Experience</label>
          <input
            type="number"
            min="0"
            max="50"
            value={yearsExperience}
            onChange={(e) => setYearsExperience(e.target.value)}
            className="w-full px-3 py-2 border border-ash bg-paper text-sm focus:outline-none focus:border-graphite"
          />
        </div>

        <div>
          <label className="label-mono block mb-1.5">Location</label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. San Francisco, Remote"
            className="w-full px-3 py-2 border border-ash bg-paper text-sm focus:outline-none focus:border-graphite"
          />
        </div>
      </div>

      <div>
        <label className="label-mono block mb-1.5">Target Companies</label>
        <p className="text-xs text-graphite/60 mb-2">
          Companies you want to work at (optional)
        </p>
        <div className="flex gap-2 mb-2">
          <input
            type="text"
            value={companyInput}
            onChange={(e) => setCompanyInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addToList(
                  companyInput,
                  targetCompanies,
                  setTargetCompanies,
                  setCompanyInput,
                );
              }
            }}
            placeholder="e.g. Stripe, Notion"
            className="flex-1 px-3 py-2 border border-ash bg-paper text-sm focus:outline-none focus:border-graphite"
          />
          <button
            type="button"
            onClick={() =>
              addToList(
                companyInput,
                targetCompanies,
                setTargetCompanies,
                setCompanyInput,
              )
            }
            className="px-3 py-2 border border-ash text-graphite hover:bg-ash transition-colors"
          >
            <Plus size={16} />
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {targetCompanies.map((company) => (
            <span
              key={company}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-mono bg-ash text-graphite"
            >
              {company}
              <button
                type="button"
                onClick={() =>
                  removeFromList(company, targetCompanies, setTargetCompanies)
                }
                className="text-graphite/50 hover:text-ink"
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      </div>

      <div>
        <label className="label-mono block mb-1.5">Target Roles</label>
        <p className="text-xs text-graphite/60 mb-2">
          Roles you're interested in (optional)
        </p>
        <div className="flex gap-2 mb-2">
          <input
            type="text"
            value={roleInput}
            onChange={(e) => setRoleInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addToList(roleInput, targetRoles, setTargetRoles, setRoleInput);
              }
            }}
            placeholder="e.g. Software Engineer, PM"
            className="flex-1 px-3 py-2 border border-ash bg-paper text-sm focus:outline-none focus:border-graphite"
          />
          <button
            type="button"
            onClick={() =>
              addToList(roleInput, targetRoles, setTargetRoles, setRoleInput)
            }
            className="px-3 py-2 border border-ash text-graphite hover:bg-ash transition-colors"
          >
            <Plus size={16} />
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {targetRoles.map((role) => (
            <span
              key={role}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-mono bg-ash text-graphite"
            >
              {role}
              <button
                type="button"
                onClick={() =>
                  removeFromList(role, targetRoles, setTargetRoles)
                }
                className="text-graphite/50 hover:text-ink"
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      </div>

      <div>
        <label className="label-mono block mb-1.5">Resume URL</label>
        <input
          type="url"
          value={resumeUrl}
          onChange={(e) => setResumeUrl(e.target.value)}
          placeholder="https://your-resume.com.pdf"
          className="w-full px-3 py-2 border border-ash bg-paper text-sm focus:outline-none focus:border-graphite"
        />
      </div>

      <div className="flex items-center gap-6">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={notifyMatches}
            onChange={(e) => setNotifyMatches(e.target.checked)}
            className="w-4 h-4 border border-ash accent-ink"
          />
          <span className="text-sm text-graphite">
            Get matched with referrers
          </span>
        </label>

        {notifyMatches && (
          <select
            value={notifyFrequency}
            onChange={(e) =>
              setNotifyFrequency(
                e.target.value as "INSTANT" | "DAILY" | "WEEKLY",
              )
            }
            className="px-2 py-1 border border-ash bg-paper text-sm focus:outline-none focus:border-graphite"
          >
            <option value="INSTANT">Instant</option>
            <option value="DAILY">Daily</option>
            <option value="WEEKLY">Weekly</option>
          </select>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full px-4 py-3 bg-ink text-white text-sm font-semibold hover:bg-graphite transition-colors disabled:opacity-50"
      >
        {isSubmitting
          ? "Saving..."
          : profile
            ? "Update Profile"
            : "Create Profile"}
      </button>
    </form>
  );
}
