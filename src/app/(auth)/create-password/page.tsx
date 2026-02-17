"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { ArrowRight, ShieldCheck, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/modules/auth/auth.client";
import { createCredentialAccount } from "@/actions/auth.actions";

const passwordSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

type PasswordForm = z.infer<typeof passwordSchema>;

interface SessionUser {
  id: string;
  email: string;
  name: string;
  image?: string | null;
}

export default function CreatePasswordPage() {
  const router = useRouter();
  const [error, setError] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
  });

  // Fetch session on mount
  useEffect(() => {
    async function fetchSession() {
      try {
        const session = await authClient.getSession();
        if (session?.data?.user) {
          setUser(session.data.user as SessionUser);
          if (session.data.user.name) {
            setValue("name", session.data.user.name);
          }
        } else {
          router.push("/login");
        }
      } catch {
        router.push("/login");
      } finally {
        setSessionLoading(false);
      }
    }
    fetchSession();
  }, [router, setValue]);

  const onSubmit = async (data: PasswordForm) => {
    if (!user) return;

    setIsLoading(true);
    setError("");

    try {
      // Create credential account directly via server action
      const result = await createCredentialAccount(
        user.id,
        user.email,
        data.password,
        data.name,
      );

      if (!result.success) {
        throw new Error(result.error || "Failed to set password");
      }

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSkip = () => {
    router.push("/dashboard");
    router.refresh();
  };

  if (sessionLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-5 h-5 border-2 border-signal border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      {/* ── Title ── */}
      <div className="text-center mb-6">
        <div className="w-12 h-12 mx-auto mb-4 flex items-center justify-center border border-ash">
          <ShieldCheck size={24} className="text-signal" />
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
          SET YOUR PASSWORD
        </h1>
        <div className="w-12 h-[3px] bg-signal mx-auto mt-3" />
      </div>

      {/* ── Subtitle ── */}
      <p className="text-center text-sm text-graphite mb-8">
        Welcome{user?.name ? `, ${user.name}` : ""}! Create a password for email
        login flexibility.
      </p>

      {/* ── Error ── */}
      {error && (
        <div className="mb-6 px-4 py-3 border border-danger/30 bg-danger/5 text-danger text-sm">
          {error}
        </div>
      )}

      {/* ── Form ── */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Email (read-only from Google) */}
        <div className="focus-line">
          <label className="label-mono block mb-1">EMAIL</label>
          <div className="input-ruled bg-ash/20 text-graphite flex items-center justify-between">
            <span>{user?.email || ""}</span>
            <span className="text-xs text-graphite/50">from Google</span>
          </div>
        </div>

        {/* Name (pre-filled, editable) */}
        <div className="focus-line">
          <label htmlFor="name" className="label-mono block mb-1">
            NAME
          </label>
          <input
            {...register("name")}
            type="text"
            id="name"
            className={`input-ruled ${errors.name ? "border-b-danger" : ""}`}
            placeholder="Your name"
          />
          {errors.name && (
            <p className="mt-1 text-xs text-danger">{errors.name.message}</p>
          )}
        </div>

        {/* Password */}
        <div className="focus-line">
          <label htmlFor="password" className="label-mono block mb-1">
            NEW PASSWORD
          </label>
          <div className="relative">
            <input
              {...register("password")}
              type={showPassword ? "text" : "password"}
              id="password"
              className={`input-ruled pr-10 ${errors.password ? "border-b-danger" : ""}`}
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-graphite hover:text-ink transition-colors cursor-pointer"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1 text-xs text-danger">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Confirm Password */}
        <div className="focus-line">
          <label htmlFor="confirmPassword" className="label-mono block mb-1">
            CONFIRM PASSWORD
          </label>
          <div className="relative">
            <input
              {...register("confirmPassword")}
              type={showConfirmPassword ? "text" : "password"}
              id="confirmPassword"
              className={`input-ruled pr-10 ${errors.confirmPassword ? "border-b-danger" : ""}`}
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-graphite hover:text-ink transition-colors cursor-pointer"
              aria-label={showConfirmPassword ? "Hide password" : "Show password"}
            >
              {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="mt-1 text-xs text-danger">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <Button type="submit" loading={isLoading} className="w-full">
          SAVE PASSWORD <ArrowRight size={16} />
        </Button>
      </form>

      {/* ── Skip ── */}
      <button
        type="button"
        onClick={handleSkip}
        className="w-full mt-3 py-3 text-sm text-graphite hover:text-ink transition-colors font-mono uppercase tracking-wider"
      >
        Skip for now
      </button>
    </div>
  );
}
