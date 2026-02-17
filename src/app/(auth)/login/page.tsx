"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { signIn } from "@/modules/auth/auth.client";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true);
    setError("");
    try {
      await signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in failed");
      setIsGoogleLoading(false);
    }
  };

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/sign-in/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        // Try to parse JSON error, fallback to status text
        let errorMessage = "Invalid email or password";
        try {
          const errorData = await response.json();
          errorMessage =
            errorData.message || errorData.error || `Error: ${response.status}`;
        } catch {
          // If JSON parsing fails, use status text
          errorMessage = response.statusText || `Error: ${response.status}`;
        }
        throw new Error(errorMessage);
      }

      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      {/* ── Title with Signal underline ── */}
      <div className="text-center mb-10">
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
          SIGN IN
        </h1>
        <div className="w-12 h-[3px] bg-signal mx-auto mt-3" />
      </div>

      {/* ── Error ── */}
      {error && (
        <div className="mb-6 px-4 py-3 border border-danger/30 bg-danger/5 text-danger text-sm">
          {error}
        </div>
      )}

      {/* ── Google OAuth ── */}
      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={isGoogleLoading}
        className="w-full flex items-center justify-center gap-3 px-4 py-3 border border-ash bg-paper hover:bg-ash/30 transition-colors text-sm font-medium text-ink disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 18 18"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 01-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"
            fill="#4285F4"
          />
          <path
            d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z"
            fill="#34A853"
          />
          <path
            d="M3.964 10.706A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.706V4.962H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.038l3.007-2.332z"
            fill="#FBBC05"
          />
          <path
            d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.962L3.964 7.294C4.672 5.163 6.656 3.58 9 3.58z"
            fill="#EA4335"
          />
        </svg>
        {isGoogleLoading ? "Redirecting..." : "Continue with Google"}
      </button>

      {/* ── Divider ── */}
      <div className="relative my-8">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-ash" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-paper px-4 text-xs font-mono text-graphite uppercase tracking-wider">
            or sign in with email
          </span>
        </div>
      </div>

      {/* ── Email/Password Form ── */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="focus-line">
          <label htmlFor="email" className="label-mono block mb-1">
            EMAIL
          </label>
          <input
            {...register("email")}
            type="email"
            id="email"
            className={`input-ruled ${errors.email ? "border-b-danger" : ""}`}
            placeholder="you@example.com"
          />
          {errors.email && (
            <p className="mt-1 text-xs text-danger">{errors.email.message}</p>
          )}
        </div>

        <div className="focus-line">
          <label htmlFor="password" className="label-mono block mb-1">
            PASSWORD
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

        <Button type="submit" loading={isLoading} className="w-full">
          SIGN IN <ArrowRight size={16} />
        </Button>
      </form>

      {/* ── Helper text ── */}
      <p className="mt-8 text-center text-sm text-graphite">
        New here? Click <strong>&quot;Continue with Google&quot;</strong> above
        to get started.
      </p>
    </div>
  );
}
