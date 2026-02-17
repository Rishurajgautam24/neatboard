"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createResumeAction } from "@/actions/resume.actions";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CreateResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateResumeModal({ isOpen, onClose }: CreateResumeModalProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>("");

  if (!isOpen) return null;

  async function handleSubmit(formData: FormData) {
    setIsLoading(true);
    setError("");

    const result = await createResumeAction(formData);

    if (result.success) {
      router.push(`/editor/${result.data.masterVersionId}`);
    } else {
      setError(result.error);
      setIsLoading(false);
    }
  }

  function handleClose() {
    router.push("/dashboard");
    onClose();
  }

  return (
    <div
      className="fixed inset-0 bg-ink/70 flex items-center justify-center z-50"
      onClick={(e) => e.target === e.currentTarget && handleClose()}
    >
      <div className="bg-paper border border-ash rounded-[4px] p-8 w-full max-w-md mx-4">
        <h2 className="label-mono text-sm text-ink mb-6">CREATE NEW RESUME</h2>

        {error && (
          <div className="mb-4 px-4 py-3 border border-danger/30 bg-danger/5 text-danger text-sm">
            {error}
          </div>
        )}

        <form action={handleSubmit} className="space-y-6">
          <div className="focus-line">
            <label htmlFor="title" className="label-mono block mb-1">
              RESUME TITLE
            </label>
            <input
              type="text"
              id="title"
              name="title"
              required
              className="input-ruled"
              placeholder="e.g., Software Engineer Resume"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" loading={isLoading}>
              CREATE <ArrowRight size={14} />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
