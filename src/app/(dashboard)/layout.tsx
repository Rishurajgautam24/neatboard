import { requireAuth } from "@/actions/auth.actions";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { LogoutButton } from "@/components/dashboard/logout-button";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAuth();

  return (
    <div className="min-h-screen bg-paper">
      {/* ── Ink Nav Bar ── */}
      <header className="bg-ink">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <nav className="flex justify-between items-center h-14">
            <Link
              href="/dashboard"
              className="font-display text-lg font-bold text-white tracking-tight"
            >
              EASYRESUME
            </Link>

            <div className="flex items-center gap-5">
              <span className="text-white/50 text-xs font-mono uppercase tracking-widest hidden sm:inline">
                {user.email}
              </span>
              <LogoutButton />
            </div>
          </nav>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="max-w-5xl mx-auto px-6 lg:px-8 py-10">{children}</main>
    </div>
  );
}
