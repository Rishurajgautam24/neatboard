import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { CompanyDetailClient } from "@/components/admin/company-actions";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function AdminCompanyDetailPage({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  await requireAdmin();

  const { companyId } = await params;

  const company = await prisma.company.findUnique({
    where: { id: companyId },
    include: {
      _count: {
        select: {
          jobs: true,
          referrerProfiles: true,
        },
      },
    },
  });

  if (!company) {
    return (
      <div className="space-y-6">
        <Link
          href="/admin/companies"
          className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Companies
        </Link>
        <div className="bg-white rounded-lg border border-slate-200 p-8 text-center">
          <h2 className="font-semibold text-slate-900 mb-2">
            Company Not Found
          </h2>
          <p className="text-slate-600">The company does not exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/admin/companies"
        className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Companies
      </Link>

      <CompanyDetailClient company={company as any} />
    </div>
  );
}
