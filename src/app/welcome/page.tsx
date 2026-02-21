import { getCurrentUser } from "@/actions/auth.actions";
import { redirect } from "next/navigation";
import Link from "next/link";
import { FileText, Briefcase, ArrowRight } from "lucide-react";

export default async function WelcomePage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const firstName = user.name ? user.name.split(" ")[0] : "";

  return (
    <div className="min-h-screen bg-paper text-ink overflow-x-hidden">
      {/* Background Grid Pattern */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(#0a0a0a 1px, transparent 1px), linear-gradient(90deg, #0a0a0a 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      <div className="relative min-h-screen flex flex-col items-center justify-center px-6 lg:px-8 py-16">
        <div className="w-full max-w-5xl">
          {/* ── Header ── */}
          <div className="text-center mb-16">
            <div className="flex items-center justify-center gap-4 mb-8">
              <div className="flex-1 h-px bg-ash max-w-24" />
              <span className="font-mono text-xs text-graphite/60 uppercase tracking-[0.2em]">
                CHOOSE YOUR PRODUCT
              </span>
              <div className="flex-1 h-px bg-ash max-w-24" />
            </div>

            <h1 className="font-display text-5xl md:text-6xl font-bold tracking-tight text-ink">
              WELCOME{firstName ? `, ${firstName.toUpperCase()}` : ""}
            </h1>
            <div className="w-16 h-[3px] bg-signal mx-auto mt-4" />
          </div>

          {/* ── Product Cards ── */}
          <div className="grid md:grid-cols-2 gap-8">
            {/* EasyResume */}
            <Link
              href="/dashboard"
              className="group relative bg-white border border-ash p-10 rounded-2xl hover:border-graphite/30 hover:shadow-xl transition-all duration-300 cursor-pointer"
            >
              {/* Icon */}
              <div className="w-14 h-14 bg-ink rounded-xl flex items-center justify-center mb-8">
                <FileText size={24} className="text-white" />
              </div>

              {/* Title */}
              <h2 className="font-display text-2xl font-bold tracking-tight text-ink mb-2">
                EasyResume
              </h2>
              <span className="font-mono text-xs text-graphite/50 uppercase tracking-widest">
                Resume Builder
              </span>

              {/* Description */}
              <p className="mt-6 text-graphite leading-relaxed">
                Build professional, ATS-optimized resumes with clean templates.
                Export pixel-perfect PDFs in seconds.
              </p>

              {/* Button */}
              <div className="mt-10">
                <span className="inline-flex items-center justify-center gap-2 w-full px-6 py-4 bg-ink text-white text-sm font-semibold rounded-xl hover:bg-graphite transition-colors">
                  Open Resume Builder
                  <ArrowRight size={16} />
                </span>
              </div>
            </Link>

            {/* NeatBoard */}
            <Link
              href="/board/jobs"
              className="group relative bg-ink border border-white/5 p-10 rounded-2xl hover:border-signal/20 hover:shadow-xl transition-all duration-300 cursor-pointer"
            >
              {/* Decorative glow */}
              <div className="absolute top-0 right-0 w-48 h-48 bg-signal/5 rounded-full blur-3xl" />

              {/* Icon */}
              <div className="relative w-14 h-14 bg-signal/10 border border-signal/20 rounded-xl flex items-center justify-center mb-8">
                <Briefcase size={24} className="text-signal" />
              </div>

              {/* Title */}
              <h2 className="relative font-display text-2xl font-bold tracking-tight text-white mb-2 group-hover:text-signal transition-colors">
                NeatBoard
              </h2>
              <span className="relative font-mono text-xs text-white/40 uppercase tracking-widest">
                Job Discovery
              </span>

              {/* Description */}
              <p className="relative mt-6 text-white/55 leading-relaxed">
                Discover curated jobs from top tech companies. Track
                applications and manage your job search in one place.
              </p>

              {/* Button */}
              <div className="relative mt-10">
                <span className="inline-flex items-center justify-center gap-2 w-full px-6 py-4 bg-signal text-white text-sm font-semibold rounded-xl hover:bg-signal/90 transition-colors">
                  Open Job Board
                  <ArrowRight size={16} />
                </span>
              </div>
            </Link>
          </div>

          {/* ── Helper Text ── */}
          <p className="text-center text-xs text-graphite/40 mt-12 font-mono">
            Switch between products anytime from the navigation
          </p>
        </div>

        {/* ── Bottom Brand ── */}
        <div className="absolute bottom-8 left-0 right-0 text-center">
          <p className="font-mono text-xs text-graphite/30 uppercase tracking-widest">
            <Link href="/" className="hover:text-ink transition-colors">
              EASYRESUME
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
