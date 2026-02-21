import { getCurrentUser } from "@/actions/auth.actions";
import { checkUserDomain } from "@/modules/domain/domain.service";
import { isAdmin } from "@/lib/admin-auth";
import { headers } from "next/headers";
import Link from "next/link";
import {
  Briefcase,
  Bookmark,
  TrendingUp,
  User,
  LogIn,
  FileText,
  Users,
  Shield,
} from "lucide-react";
import { LogoutButton } from "@/components/dashboard/logout-button";

export default async function BoardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  const admin = await isAdmin();

  const headersList = await headers();
  const pathname = headersList.get("x-pathname") || "";
  const isPublicRoute =
    pathname === "/board/jobs" || pathname.startsWith("/board/jobs/");

  let domainAllowed = true;
  if (user && !isPublicRoute) {
    const domainCheck = await checkUserDomain(user.email);
    domainAllowed = domainCheck.isAllowed;
  }

  return (
    <div className="min-h-screen bg-paper">
      {/* ── Header ── */}
      <header className="bg-ink sticky top-0 z-50">
        <div className="mx-auto px-3 sm:px-6 lg:px-8 max-w-7xl">
          <nav className="flex justify-between items-center h-12 sm:h-14">
            <div className="flex items-center gap-2 sm:gap-6">
              <Link
                href="/board/jobs"
                className="font-display text-base sm:text-lg font-bold text-white tracking-tight"
              >
                NEATBOARD
              </Link>

              <div className="hidden sm:flex items-center gap-1">
                <NavLink href="/board/jobs">
                  <Briefcase size={14} />
                  Jobs
                </NavLink>
                {user && (
                  <>
                    <NavLink href="/board/saved">
                      <Bookmark size={14} />
                      Saved
                    </NavLink>
                    <NavLink href="/board/tracker">
                      <TrendingUp size={14} />
                      Tracker
                    </NavLink>
                    <NavLink href="/board/referrer">
                      <Users size={14} />
                      Refer
                    </NavLink>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-4">
              <Link
                href="/dashboard"
                className="flex items-center gap-1.5 text-white/50 hover:text-white transition-colors"
              >
                <FileText size={14} className="shrink-0" />
                <span className="text-[10px] sm:text-xs font-mono uppercase tracking-widest hidden sm:inline">
                  Resume Builder
                </span>
              </Link>
              {admin && (
                <Link
                  href="/admin/dashboard"
                  className="flex items-center gap-1.5 text-signal hover:text-white transition-colors"
                >
                  <Shield size={14} className="shrink-0" />
                  <span className="text-[10px] sm:text-xs font-mono uppercase tracking-widest hidden sm:inline">
                    Admin
                  </span>
                </Link>
              )}
              {user ? (
                <div className="flex items-center gap-2 sm:gap-3">
                  <Link
                    href="/profile"
                    className="flex items-center gap-1.5 text-white/50 hover:text-white transition-colors"
                  >
                    <User size={14} className="shrink-0" />
                    <span className="text-[10px] sm:text-xs font-mono hidden sm:inline max-w-[120px] lg:max-w-none truncate">
                      {user.email}
                    </span>
                  </Link>
                  <LogoutButton variant="dark" />
                </div>
              ) : (
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 px-2 sm:px-3 py-1.5 text-[10px] sm:text-xs font-mono uppercase tracking-widest text-white/60 hover:text-white border border-white/20 hover:border-white/40 rounded-lg transition-colors"
                >
                  <LogIn size={14} />
                  <span className="hidden sm:inline">Sign In</span>
                </Link>
              )}
            </div>
          </nav>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 max-w-7xl pb-20 sm:pb-8">
        {children}
      </main>

      {/* ── Mobile Bottom Nav ── */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 bg-ink border-t border-white/5 safe-area-bottom z-50">
        <nav className="flex justify-around items-center h-14">
          <MobileNavLink href="/board/jobs" icon={<Briefcase size={20} />}>
            Jobs
          </MobileNavLink>
          {user && (
            <>
              <MobileNavLink href="/board/saved" icon={<Bookmark size={20} />}>
                Saved
              </MobileNavLink>
              <MobileNavLink
                href="/board/tracker"
                icon={<TrendingUp size={20} />}
              >
                Tracker
              </MobileNavLink>
              <MobileNavLink href="/board/referrer" icon={<Users size={20} />}>
                Refer
              </MobileNavLink>
            </>
          )}
        </nav>
      </div>
    </div>
  );
}

function NavLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-[10px] sm:text-xs font-mono uppercase tracking-widest text-white/50 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
    >
      {children}
    </Link>
  );
}

function MobileNavLink({
  href,
  icon,
  children,
}: {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="flex flex-col items-center gap-0.5 py-1 px-4 text-white/50 hover:text-white transition-colors"
    >
      {icon}
      <span className="text-[10px] font-mono">{children}</span>
    </Link>
  );
}
