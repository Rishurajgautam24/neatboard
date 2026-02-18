"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ProfileFormProps {
  user: {
    id: string;
    name: string | null;
    email: string;
  };
}

export function ProfileForm({ user }: ProfileFormProps) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user.name || "");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSave() {
    if (!name.trim()) {
      setError("Name is required");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const res = await fetch("/api/user/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });

      if (!res.ok) {
        throw new Error("Failed to update name");
      }

      setIsEditing(false);
      router.refresh();
    } catch (err) {
      setError("Failed to update name");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div>
      {isEditing ? (
        <div className="space-y-4">
          <div className="focus-line">
            <label className="label-mono block mb-1">NAME</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-ruled"
              placeholder="Your name"
            />
          </div>
          {error && <p className="text-xs text-danger">{error}</p>}
          <div className="flex gap-2">
            <Button onClick={handleSave} loading={isLoading} size="sm">
              <Check size={14} /> Save
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setIsEditing(false);
                setName(user.name || "");
                setError("");
              }}
              disabled={isLoading}
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex items-start justify-between">
          <div>
            <p className="label-mono text-xs text-graphite mb-1">NAME</p>
            <p className="text-lg font-display font-bold text-ink">
              {user.name || "Not set"}
            </p>
          </div>
          <button
            onClick={() => setIsEditing(true)}
            className="p-2 text-graphite hover:text-ink transition-colors touch-target"
            aria-label="Edit name"
          >
            <Pencil size={16} strokeWidth={1.5} />
          </button>
        </div>
      )}

      <div className="mt-6 pt-6 border-t border-ash">
        <p className="label-mono text-xs text-graphite mb-1">EMAIL</p>
        <p className="text-ink">{user.email}</p>
        <p className="text-xs text-graphite mt-1">Email is managed by Google</p>
      </div>
    </div>
  );
}
