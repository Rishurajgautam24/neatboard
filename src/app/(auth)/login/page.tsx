"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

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
        const errorData = await response.json();
        throw new Error(errorData.message || "Invalid email or password");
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

      {/* ── Form ── */}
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
          <input
            {...register("password")}
            type="password"
            id="password"
            className={`input-ruled ${errors.password ? "border-b-danger" : ""}`}
            placeholder="••••••••"
          />
          {errors.password && (
            <p className="mt-1 text-xs text-danger">{errors.password.message}</p>
          )}
        </div>

        <Button type="submit" loading={isLoading} className="w-full">
          SIGN IN <ArrowRight size={16} />
        </Button>
      </form>

      {/* ── Link ── */}
      <p className="mt-8 text-center text-sm text-graphite">
        No account?{" "}
        <Link href="/register" className="text-ink font-semibold link-underline">
          Register
        </Link>
      </p>
    </div>
  );
}
