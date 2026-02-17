"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createVersionAction } from "@/actions/version.actions";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CreateVersionModalProps {
  isOpen: boolean;
  onClose: () => void;
  resumeId: string;
}

export function CreateVersionModal({ isOpen, onClose, resumeId }: CreateVersionModalProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>("");

  if (!isOpen) return null;

  async function handleSubmit(formData: FormData) {
    setIsLoading(true);
    setError("");

    formData.append("resumeId", resumeId);
    const result = await createVersionAction(formData);

    if (result.success) {
      router.push(`/editor/${result.data.id}`);
    } else {
      setError(result.error);
      setIsLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 bg-ink/70 flex items-center justify-center z-50"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-paper border border-ash rounded-[4px] p-8 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
        <h2 className="label-mono text-sm text-ink mb-2">CREATE JOB VERSION</h2>
        <p className="text-graphite text-sm mb-6">
          Tailor your resume for a specific job application.
        </p>

        {error && (
          <div className="mb-4 px-4 py-3 border border-danger/30 bg-danger/5 text-danger text-sm">
            {error}
          </div>
        )}

        <form action={handleSubmit} className="space-y-5">
          <div className="focus-line">
            <label htmlFor="jobTitle" className="label-mono block mb-1">
              JOB TITLE
            </label>
            <input
              type="text"
              id="jobTitle"
              name="jobTitle"
              required
              className="input-ruled"
              placeholder="e.g., Senior Software Engineer"
            />
          </div>

          <div className="focus-line">
            <label htmlFor="companyName" className="label-mono block mb-1">
              COMPANY NAME
            </label>
            <input
              type="text"
              id="companyName"
              name="companyName"
              required
              className="input-ruled"
              placeholder="e.g., Google"
            />
          </div>

          <div className="focus-line">
            <label htmlFor="jobDescription" className="label-mono block mb-1">
              JOB DESCRIPTION
              <span className="text-graphite/50 ml-2 normal-case tracking-normal text-xs">(optional)</span>
            </label>
            <textarea
              id="jobDescription"
              name="jobDescription"
              rows={5}
              className="input-ruled resize-y min-h-[100px]"
              placeholder="Paste the job description for keyword analysis..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={isLoading}>
              CREATE VERSION <ArrowRight size={14} />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
