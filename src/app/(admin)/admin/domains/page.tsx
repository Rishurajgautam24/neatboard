import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { DomainsClient } from "@/components/admin/domains-client";

export default async function AdminDomainsPage() {
  await requireAdmin();

  const domains = await prisma.allowedDomain.findMany({
    orderBy: { domain: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-900">
          Domains
        </h1>
        <p className="text-slate-600">Manage allowed email domains</p>
      </div>

      <DomainsClient initialDomains={domains} />
    </div>
  );
}
