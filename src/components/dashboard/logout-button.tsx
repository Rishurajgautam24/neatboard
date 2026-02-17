"use client";

import { LogOut } from "lucide-react";
import { signOut } from "@/modules/auth/auth.client";
import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await signOut();
      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
      // Force redirect anyway
      window.location.href = "/";
    }
  };

  return (
    <button
      onClick={handleLogout}
      className="flex items-center gap-1.5 text-white/50 hover:text-white cursor-pointer text-xs font-mono uppercase tracking-widest transition-colors"
    >
      <LogOut size={14} strokeWidth={1.5} />
      Out
    </button>
  );
}
