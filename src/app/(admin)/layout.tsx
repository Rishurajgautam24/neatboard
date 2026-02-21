import { requireAdmin } from "@/lib/admin-auth";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Building2,
  Briefcase,
  UserPlus,
  Handshake,
  RefreshCw,
  Globe,
  Settings,
  ArrowLeft,
  LogOut,
  ClipboardList,
} from "lucide-react";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAdmin();

  const navItems = [
    { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/users", label: "Users", icon: Users },
    { href: "/admin/companies", label: "Companies", icon: Building2 },
    { href: "/admin/jobs", label: "Jobs", icon: Briefcase },
    { href: "/admin/referrers", label: "Referrers", icon: UserPlus },
    { href: "/admin/referrals", label: "Referrals", icon: Handshake },
    { href: "/admin/scrape", label: "Scrape", icon: RefreshCw },
    { href: "/admin/domains", label: "Domains", icon: Globe },
    { href: "/admin/audit", label: "Audit", icon: ClipboardList },
    { href: "/admin/settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-slate-900 text-white sticky top-0 z-50">
        <div className="max-w-full mx-auto px-4">
          <nav className="flex justify-between items-center h-14">
            <div className="flex items-center gap-8">
              <Link
                href="/admin/dashboard"
                className="font-display text-lg font-bold tracking-tight"
              >
                ADMIN
              </Link>

              <div className="hidden md:flex items-center gap-1">
                {navItems.slice(0, 6).map((item) => (
                  <AdminNavLink
                    key={item.href}
                    href={item.href}
                    icon={<item.icon size={16} />}
                  >
                    {item.label}
                  </AdminNavLink>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Link
                href="/dashboard"
                className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors"
              >
                <ArrowLeft size={16} />
                <span className="hidden sm:inline">Switch to Board</span>
              </Link>
            </div>
          </nav>
        </div>
      </header>

      <div className="flex">
        <aside className="hidden lg:block w-56 bg-white border-r border-slate-200 min-h-[calc(100vh-3.5rem)]">
          <nav className="p-4 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 rounded-md transition-colors"
              >
                <item.icon size={18} />
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}

function AdminNavLink({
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
      className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800 rounded-md transition-colors"
    >
      {icon}
      {children}
    </Link>
  );
}
