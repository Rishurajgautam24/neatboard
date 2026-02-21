"use client";

import { LogOut } from "lucide-react";
import { signOut } from "@/modules/auth/auth.client";
import { useRouter } from "next/navigation";

interface LogoutButtonProps {
  variant?: "light" | "dark";
}

export function LogoutButton({ variant = "dark" }: LogoutButtonProps) {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await signOut();
      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
      window.location.href = "/";
    }
  };

  const baseClasses =
    "flex items-center gap-1.5 cursor-pointer text-xs font-mono uppercase tracking-widest transition-colors";

  const variantClasses =
    variant === "dark"
      ? "text-white/50 hover:text-white"
      : "text-slate-500 hover:text-slate-900";

  return (
    <button
      onClick={handleLogout}
      className={`${baseClasses} ${variantClasses}`}
    >
      <LogOut size={14} strokeWidth={1.5} />
      Out
    </button>
  );
}
