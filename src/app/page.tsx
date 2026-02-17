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
                <Button variant="wire" size="sm" className="border-white/30 text-white hover:bg-white hover:text-ink">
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
                  className={i === 1 ? "md:border-x md:border-white/10 md:px-8" : ""}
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
            <h2 className="label-mono text-sm text-ink whitespace-nowrap">HOW IT WORKS</h2>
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
                <p className="text-graphite leading-relaxed">
                  {step.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonial Strip ── */}
      <section className="border-t border-ash py-20 px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <motion.blockquote
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <p className="font-display text-2xl md:text-3xl font-bold tracking-tight text-ink leading-snug mb-6">
              &ldquo;EasyResume helped me land my dream job. I stopped guessing
              what to cut and started knowing.&rdquo;
            </p>
            <cite className="label-mono text-graphite not-italic">
              SARAH K. · PRODUCT MANAGER @ GOOGLE
            </cite>
          </motion.blockquote>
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
            <Link href="#" className="hover:text-white transition-colors">Privacy</Link>
            <Link href="#" className="hover:text-white transition-colors">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
