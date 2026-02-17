"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterForm) => {
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/sign-up/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          password: data.password,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to create account");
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
          REGISTER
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
          <label htmlFor="name" className="label-mono block mb-1">NAME</label>
          <input
            {...register("name")}
            type="text"
            id="name"
            className={`input-ruled ${errors.name ? "border-b-danger" : ""}`}
            placeholder="John Doe"
          />
          {errors.name && (
            <p className="mt-1 text-xs text-danger">{errors.name.message}</p>
          )}
        </div>

        <div className="focus-line">
          <label htmlFor="email" className="label-mono block mb-1">EMAIL</label>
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
          <label htmlFor="password" className="label-mono block mb-1">PASSWORD</label>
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

        <div className="focus-line">
          <label htmlFor="confirmPassword" className="label-mono block mb-1">CONFIRM PASSWORD</label>
          <input
            {...register("confirmPassword")}
            type="password"
            id="confirmPassword"
            className={`input-ruled ${errors.confirmPassword ? "border-b-danger" : ""}`}
            placeholder="••••••••"
          />
          {errors.confirmPassword && (
            <p className="mt-1 text-xs text-danger">{errors.confirmPassword.message}</p>
          )}
        </div>

        <Button type="submit" loading={isLoading} className="w-full">
          CREATE ACCOUNT <ArrowRight size={16} />
        </Button>
      </form>

      {/* ── Link ── */}
      <p className="mt-8 text-center text-sm text-graphite">
        Already have an account?{" "}
        <Link href="/login" className="text-ink font-semibold link-underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
