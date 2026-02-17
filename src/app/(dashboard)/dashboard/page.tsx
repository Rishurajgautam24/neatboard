import Link from "next/link";
import { Plus } from "lucide-react";
import { redirect } from "next/navigation";
import { getResumes } from "@/modules/resume/resume.service";
import { getVersionsByResumeId } from "@/modules/version/version.service";
import { requireAuth, hasPasswordAccount } from "@/actions/auth.actions";
import { ResumeCard } from "@/components/dashboard/resume-card";
import { CreateResumeModalWrapper } from "@/components/dashboard/create-resume-modal-wrapper";
import { Button } from "@/components/ui/button";

interface DashboardPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function DashboardPage({
  searchParams,
}: DashboardPageProps) {
  const user = await requireAuth();

  // Check if user has a password account (credential)
  const hasPassword = await hasPasswordAccount(user.id);
  if (!hasPassword) {
    redirect("/create-password");
  }
  const resumes = await getResumes(user.id);
  const params = await searchParams;
  const showCreateModal = params.create === "true";

  const resumesWithVersions = await Promise.all(
    resumes.map(async (resume) => {
      const versions = await getVersionsByResumeId(resume.id, user.id);
      return { resume, versions };
    }),
  );

  const totalVersions = resumesWithVersions.reduce(
    (acc, { versions }) => acc + versions.length,
    0,
  );

  return (
    <div>
      {/* ── Section Header ── */}
      <div className="flex items-center gap-4 mb-8">
        <h1 className="label-mono text-sm text-ink whitespace-nowrap">
          MY RESUMES
        </h1>
        <div className="flex-1 h-px bg-ash" />
        <Link href="/dashboard?create=true">
          <Button size="sm">
            <Plus size={14} strokeWidth={1.5} />
            New Resume
          </Button>
        </Link>
      </div>

      {/* ── Inline Stats Strip ── */}
      <div className="flex items-center border-y border-ash divide-x divide-ash mb-10">
        <div className="py-4 pr-8">
          <span className="font-display text-3xl font-bold text-ink block">
            {resumes.length}
          </span>
          <span className="label-mono mt-1 block">RESUMES</span>
        </div>
        <div className="py-4 px-8">
          <span className="font-display text-3xl font-bold text-ink block">
            {totalVersions}
          </span>
          <span className="label-mono mt-1 block">VERSIONS</span>
        </div>
      </div>

      {/* ── Resume List ── */}
      {resumes.length === 0 ? (
        <div className="border border-ash py-16 text-center">
          <p className="font-display text-xl font-bold text-ink mb-2">
            No resumes yet
          </p>
          <p className="text-graphite text-sm mb-6">
            Create your first resume to get started.
          </p>
          <Link href="/dashboard?create=true">
            <Button>
              <Plus size={14} strokeWidth={1.5} />
              Create Resume
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {resumesWithVersions.map(({ resume, versions }) => (
            <ResumeCard key={resume.id} resume={resume} versions={versions} />
          ))}
        </div>
      )}

      <CreateResumeModalWrapper isOpen={showCreateModal} />
    </div>
  );
}
