"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Eye, EyeOff, Lock, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createCredentialAccount } from "@/actions/auth.actions";

interface PasswordSectionProps {
  hasPassword: boolean;
  userId: string;
  email: string;
}

export function PasswordSection({
  hasPassword,
  userId,
  email,
}: PasswordSectionProps) {
  const router = useRouter();
  const [isSetting, setIsSetting] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSetPassword() {
    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const result = await createCredentialAccount(userId, email, password);
      if (!result.success) {
        throw new Error(result.error || "Failed to set password");
      }
      setSuccess(true);
      setIsSetting(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to set password");
    } finally {
      setIsLoading(false);
    }
  }

  if (success || hasPassword) {
    return (
      <div className="flex items-center gap-3">
        <div className="p-2 bg-success/10 rounded-full">
          <Check size={20} className="text-success" strokeWidth={2} />
        </div>
        <div>
          <p className="font-semibold text-ink">Password Set</p>
          <p className="text-xs text-graphite">
            You can login with email and password
          </p>
        </div>
      </div>
    );
  }

  if (isSetting) {
    return (
      <div className="space-y-4">
        <div className="focus-line">
          <label className="label-mono block mb-1">NEW PASSWORD</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-ruled pr-10"
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-graphite hover:text-ink transition-colors cursor-pointer"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <div className="focus-line">
          <label className="label-mono block mb-1">CONFIRM PASSWORD</label>
          <input
            type={showPassword ? "text" : "password"}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="input-ruled"
            placeholder="••••••••"
          />
        </div>

        {error && <p className="text-xs text-danger">{error}</p>}

        <div className="flex gap-2">
          <Button onClick={handleSetPassword} loading={isLoading} size="sm">
            <Lock size={14} /> Set Password
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setIsSetting(false);
              setPassword("");
              setConfirmPassword("");
              setError("");
            }}
            disabled={isLoading}
          >
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start justify-between">
      <div>
        <p className="font-semibold text-ink">No Password Set</p>
        <p className="text-xs text-graphite mt-1">
          Set a password to login with email instead of Google
        </p>
      </div>
      <Button variant="wire" size="sm" onClick={() => setIsSetting(true)}>
        Set Password
      </Button>
    </div>
  );
}
