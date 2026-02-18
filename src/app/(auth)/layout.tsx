import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-paper px-4 py-8 safe-area-top safe-area-bottom">
      <div className="w-full max-w-sm">{children}</div>

      {/* ── Bottom Brand ── */}
      <p className="mt-8 sm:mt-12 font-mono text-xs text-graphite/40 uppercase tracking-widest">
        <Link href="/" className="hover:text-ink transition-colors">
          EASYRESUME
        </Link>
      </p>
    </div>
  );
}
