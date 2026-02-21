import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { JobDetailClient } from "@/components/admin/job-actions";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function AdminJobDetailPage({
  params,
}: {
  params: Promise<{ jobId: string }>;
}) {
  await requireAdmin();

  const { jobId } = await params;

  const job = await prisma.job.findUnique({
    where: { id: jobId },
    include: {
      company: { select: { name: true, logoUrl: true } },
      _count: {
        select: {
          applications: true,
          savedBy: true,
        },
      },
    },
  });

  if (!job) {
    return (
      <div className="space-y-6">
        <Link
          href="/admin/jobs"
          className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Jobs
        </Link>
        <div className="bg-white rounded-lg border border-slate-200 p-8 text-center">
          <h2 className="font-semibold text-slate-900 mb-2">Job Not Found</h2>
          <p className="text-slate-600">The job does not exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/admin/jobs"
        className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Jobs
      </Link>

      <JobDetailClient job={job as any} />
    </div>
  );
}
