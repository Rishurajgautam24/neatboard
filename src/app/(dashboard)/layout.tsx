import { requireAuth } from "@/actions/auth.actions";
import { isAdmin } from "@/lib/admin-auth";
import Link from "next/link";
import { LogOut, User, Briefcase, Shield } from "lucide-react";
import { LogoutButton } from "@/components/dashboard/logout-button";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAuth();
  const admin = await isAdmin();

  return (
    <div className="min-h-screen bg-paper">
      {/* ── Ink Nav Bar ── */}
      <header className="bg-ink safe-area-top">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex justify-between items-center h-14">
            <Link
              href="/dashboard"
              className="font-display text-lg font-bold text-white tracking-tight"
            >
              EASYRESUME
            </Link>

            <div className="flex items-center gap-3 sm:gap-5">
              <Link
                href="/board/jobs"
                className="flex items-center gap-1.5 text-white/50 hover:text-white transition-colors"
                title="NeatBoard - Job Board"
              >
                <Briefcase size={16} strokeWidth={1.5} />
                <span className="text-xs font-mono uppercase tracking-widest hidden sm:inline">
                  Jobs
                </span>
              </Link>
              {admin && (
                <Link
                  href="/admin/dashboard"
                  className="flex items-center gap-1.5 text-signal hover:text-white transition-colors"
                  title="Admin Portal"
                >
                  <Shield size={16} strokeWidth={1.5} />
                  <span className="text-xs font-mono uppercase tracking-widest hidden sm:inline">
                    Admin
                  </span>
                </Link>
              )}
              <Link
                href="/profile"
                className="flex items-center gap-2 text-white/50 hover:text-white transition-colors group"
              >
                <User size={16} strokeWidth={1.5} className="hidden sm:block" />
                <span className="text-xs font-mono uppercase tracking-widest hidden sm:inline group-hover:text-signal transition-colors">
                  {user.email}
                </span>
              </Link>
              <LogoutButton />
            </div>
          </nav>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 pb-24 lg:pb-10">
        {children}
      </main>

      {/* ── Mobile Bottom Nav ── */}
      <MobileBottomNav />
    </div>
  );
}
