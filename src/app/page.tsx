"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
};

const stagger = {
  animate: { transition: { staggerChildren: 0.08 } },
};

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* ── Ink Nav Bar ── */}
      <header className="bg-ink">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <nav className="flex justify-between items-center h-14">
            <Link
              href="/"
              className="font-display text-lg font-bold text-white tracking-tight"
            >
              EASYRESUME
            </Link>
            <div className="flex items-center gap-6">
              <Link
                href="/login"
                className="text-white/70 hover:text-white text-xs font-mono uppercase tracking-widest link-underline transition-colors"
              >
                Sign In
              </Link>
              <Link href="/register">
                <Button
                  variant="wire"
                  size="sm"
                  className="border-white/30 text-white hover:bg-white hover:text-ink"
                >
                  Get Started
                </Button>
              </Link>
            </div>
          </nav>
        </div>
      </header>

      {/* ── Hero: Massive Staggered Typography ── */}
      <section className="pt-24 pb-32 px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <motion.div
            variants={stagger}
            initial="initial"
            animate="animate"
            className="mb-12"
          >
            <motion.h1
              variants={fadeUp}
              transition={{ duration: 0.5 }}
              className="font-display text-[clamp(3rem,10vw,8rem)] font-bold leading-[0.9] tracking-[-0.03em] text-ink"
            >
              BUILD
            </motion.h1>
            <motion.h1
              variants={fadeUp}
              transition={{ duration: 0.5 }}
              className="font-display text-[clamp(3rem,10vw,8rem)] font-bold leading-[0.9] tracking-[-0.03em] text-ink pl-[clamp(1rem,5vw,3rem)]"
            >
              YOUR
            </motion.h1>
            <motion.h1
              variants={fadeUp}
              transition={{ duration: 0.5 }}
              className="font-display text-[clamp(3rem,10vw,8rem)] font-bold leading-[0.9] tracking-[-0.03em] text-signal pl-[clamp(2rem,10vw,6rem)]"
            >
              FUTURE.
            </motion.h1>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="max-w-xl"
          >
            <p className="text-lg text-graphite leading-relaxed mb-8">
              One master resume. Infinite tailored versions.
              <br />
              Export pixel-perfect PDFs in seconds.
            </p>
            <Link href="/register">
              <Button size="lg">
                Get Started Free <ArrowRight size={18} />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ── Diagonal Divider ── */}
      <div className="relative h-16 bg-paper">
        <svg
          className="absolute bottom-0 w-full h-16"
          viewBox="0 0 1440 64"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <polygon fill="#0A0A0A" points="0,64 1440,32 1440,64" />
        </svg>
      </div>

      {/* ── Features (Asymmetric Columns) ── */}
      <section className="bg-ink text-white py-20 px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6 }}
          >
            <div className="grid grid-cols-1 md:grid-cols-[1fr_2fr_1fr] gap-12 md:gap-8">
              {[
                {
                  title: "MASTER RESUME",
                  desc: "Create your base once. Every skill, every role, every achievement in one place.",
                },
                {
                  title: "TAILORED VERSIONS",
                  desc: "Clone your master and cut it down for each specific job description. Match keywords. Beat the ATS. Stand out to humans.",
                },
                {
                  title: "EXPORT PDF",
                  desc: "Pixel-perfect A4 output. Consistent formatting. Print-ready in seconds.",
                },
              ].map((feature, i) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.12, duration: 0.5 }}
                  className={
                    i === 1 ? "md:border-x md:border-white/10 md:px-8" : ""
                  }
                >
                  <p className="font-mono text-xs text-white/40 tracking-widest uppercase mb-3">
                    0{i + 1}
                  </p>
                  <h3 className="font-display text-xl font-bold tracking-tight mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-white/60 leading-relaxed text-sm">
                    {feature.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="py-24 px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-4 mb-16">
            <h2 className="label-mono text-sm text-ink whitespace-nowrap">
              HOW IT WORKS
            </h2>
            <div className="flex-1 h-px bg-ash" />
            <span className="label-mono text-sm text-graphite">3 STEPS</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              {
                step: "01",
                title: "WRITE",
                desc: "Build your master resume with every skill and role you've ever had.",
              },
              {
                step: "02",
                title: "TAILOR",
                desc: "Clone and cut for each specific job description. Paste the JD, see your keyword match.",
              },
              {
                step: "03",
                title: "EXPORT",
                desc: "Download a print-ready PDF with consistent, professional formatting.",
              },
            ].map((step, i) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
              >
                <span className="font-display text-5xl font-bold text-ash block mb-4">
                  {step.step}.
                </span>
                <h3 className="font-display text-2xl font-bold tracking-tight mb-3">
                  {step.title}
                </h3>
                <p className="text-graphite leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Message from the Creator ── */}
      <section className="border-t border-ash py-20 px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <p className="label-mono text-xs text-graphite mb-6 tracking-[0.2em]">
              MESSAGE FROM THE CREATOR
            </p>
            <p className="font-display text-2xl md:text-3xl font-bold tracking-tight text-ink leading-snug mb-6">
              &ldquo;Aim is One Master Resume, Unlimited Tailored
              Resumes.&rdquo;
            </p>
            <p className="label-mono text-graphite mb-4">
              RISHU RAJ GAUTAM · ASSOCIATE DATA SCIENTIST
            </p>
            <div className="flex items-center justify-center gap-5">
              <a
                href="https://linkedin.com/in/rishurajgautam"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-graphite hover:text-signal transition-colors font-mono"
              >
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
                LinkedIn
              </a>
              <a
                href="https://youtube.com/@myowncampus"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-graphite hover:text-signal transition-colors font-mono"
              >
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
                YouTube
              </a>
              <a
                href="https://www.instagram.com/rishu.init/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-graphite hover:text-signal transition-colors font-mono"
              >
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
                Instagram
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="py-20 px-6 lg:px-8 text-center">
        <Link href="/register">
          <Button size="lg">
            Get Started Free <ArrowRight size={18} />
          </Button>
        </Link>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-ink text-white/50 py-6 px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex justify-between items-center text-xs font-mono uppercase tracking-widest">
          <span>EASYRESUME · 2026</span>
          <div className="flex gap-6">
            <Link href="#" className="hover:text-white transition-colors">
              Privacy
            </Link>
            <Link href="#" className="hover:text-white transition-colors">
              Terms
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
