"use client";

import Link from "next/link";
import { ArrowRight, FileText, Copy, Download, CheckCircle, Zap, Target, Star } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

const fadeUp = {
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
};

const stagger = {
  animate: { transition: { staggerChildren: 0.1 } },
};

const FEATURES = [
  {
    icon: FileText,
    step: "01",
    title: "MASTER RESUME",
    desc: "Create your base once. Every skill, every role, every achievement in one comprehensive document.",
  },
  {
    icon: Target,
    step: "02",
    title: "TAILORED VERSIONS",
    desc: "Clone and cut for each specific job. Match keywords. Beat the ATS. Stand out to humans.",
  },
  {
    icon: Download,
    step: "03",
    title: "PIXEL-PERFECT PDF",
    desc: "A4-ready output. Consistent formatting. Professional, print-ready in seconds.",
  },
];

const STATS = [
  { value: "10x", label: "Faster Applications" },
  { value: "ATS", label: "Optimized Output" },
  { value: "∞", label: "Tailored Versions" },
  { value: "100%", label: "Free to Start" },
];

const PROCESS_STEPS = [
  {
    step: "01",
    icon: FileText,
    title: "WRITE ONCE",
    desc: "Build your master resume with every skill, project, and role you've ever had.",
  },
  {
    step: "02",
    icon: Copy,
    title: "CLONE & TAILOR",
    desc: "Duplicate your master for each job. Paste the JD, check your keyword match score.",
  },
  {
    step: "03",
    icon: Download,
    title: "EXPORT & WIN",
    desc: "Download a print-ready PDF. Consistent, professional, pixel-perfect every time.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-paper text-ink overflow-x-hidden">

      {/* ── Floating Navigation ── */}
      <header className="fixed top-4 left-4 right-4 z-50">
        <div className="max-w-6xl mx-auto bg-ink/95 backdrop-blur-md rounded-2xl px-5 py-3 shadow-2xl border border-white/5">
          <nav className="flex justify-between items-center">
            {/* Logo */}
            <Link
              href="/"
              className="flex items-center gap-2 font-display text-base font-bold text-white tracking-tight"
            >
              <div className="w-7 h-7 bg-signal rounded-lg flex items-center justify-center">
                <FileText size={14} className="text-white" />
              </div>
              EASYRESUME
            </Link>

            {/* Nav Links */}
            <div className="hidden md:flex items-center gap-8">
              <a href="#how-it-works" className="text-white/60 hover:text-white text-xs font-mono uppercase tracking-widest transition-colors cursor-pointer">
                How It Works
              </a>
              <a href="#features" className="text-white/60 hover:text-white text-xs font-mono uppercase tracking-widest transition-colors cursor-pointer">
                Features
              </a>
            </div>

            {/* Auth Buttons */}
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="text-white/60 hover:text-white text-xs font-mono uppercase tracking-widest link-underline transition-colors hidden sm:block"
              >
                Sign In
              </Link>
              <Link href="/register">
                <Button
                  size="sm"
                  className="bg-signal hover:bg-signal/90 text-white border-0 rounded-xl text-xs font-mono uppercase tracking-wider cursor-pointer"
                >
                  Get Started
                </Button>
              </Link>
            </div>
          </nav>
        </div>
      </header>

      {/* ── Hero Section ── */}
      <section className="pt-36 pb-24 px-6 lg:px-8 relative">
        {/* Background Grid Pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(#0a0a0a 1px, transparent 1px), linear-gradient(90deg, #0a0a0a 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />

        <div className="max-w-6xl mx-auto relative">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 border border-ash rounded-full px-4 py-1.5 mb-10"
          >
            <Zap size={12} className="text-signal" />
            <span className="font-mono text-xs text-graphite uppercase tracking-widest">
              One Master → Unlimited Tailored Resumes
            </span>
          </motion.div>

          {/* Headline */}
          <motion.div
            variants={stagger}
            initial="initial"
            animate="animate"
            className="mb-10"
          >
            <motion.h1
              variants={fadeUp}
              transition={{ duration: 0.55 }}
              className="font-display text-[clamp(3.2rem,10vw,8.5rem)] font-bold leading-[0.88] tracking-[-0.03em] text-ink"
            >
              BUILD
            </motion.h1>
            <motion.h1
              variants={fadeUp}
              transition={{ duration: 0.55 }}
              className="font-display text-[clamp(3.2rem,10vw,8.5rem)] font-bold leading-[0.88] tracking-[-0.03em] text-ink pl-[clamp(1.5rem,6vw,4rem)]"
            >
              YOUR
            </motion.h1>
            <motion.h1
              variants={fadeUp}
              transition={{ duration: 0.55 }}
              className="font-display text-[clamp(3.2rem,10vw,8.5rem)] font-bold leading-[0.88] tracking-[-0.03em] text-signal pl-[clamp(3rem,12vw,8rem)]"
            >
              FUTURE.
            </motion.h1>
          </motion.div>

          {/* Subtext + CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.55 }}
            className="flex flex-col sm:flex-row items-start sm:items-center gap-6 max-w-2xl"
          >
            <p className="text-base text-graphite leading-relaxed">
              One master resume. Infinite tailored versions.
              <br className="hidden sm:block" />
              Export pixel-perfect PDFs in seconds.
            </p>
            <div className="flex items-center gap-3 shrink-0">
              <Link href="/register">
                <Button
                  size="lg"
                  className="bg-ink hover:bg-graphite text-white cursor-pointer flex items-center gap-2 rounded-xl font-mono text-sm uppercase tracking-wider px-6"
                >
                  Start Free <ArrowRight size={16} />
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Trust Signals */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7, duration: 0.5 }}
            className="mt-8 flex items-center gap-4"
          >
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={12} className="fill-signal text-signal" />
              ))}
            </div>
            <span className="font-mono text-xs text-graphite">Free to use · No credit card required</span>
          </motion.div>
        </div>
      </section>

      {/* ── Stats Bar ── */}
      <section className="border-y border-ash py-10 px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.5 }}
                className="text-center md:text-left"
              >
                <div className="font-display text-4xl font-bold text-ink tracking-tight mb-1">
                  {stat.value}
                </div>
                <div className="font-mono text-xs text-graphite uppercase tracking-widest">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features Section ── */}
      <section id="features" className="bg-ink text-white py-24 px-6 lg:px-8 relative overflow-hidden">
        {/* Subtle background accents */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-signal/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-signal/3 rounded-full blur-2xl" />

        <div className="max-w-6xl mx-auto relative">
          {/* Section header */}
          <div className="flex items-center gap-4 mb-16">
            <span className="font-mono text-xs text-white/30 uppercase tracking-[0.2em]">FEATURES</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {FEATURES.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12, duration: 0.5 }}
                className="group relative p-8 rounded-2xl border border-white/8 hover:border-signal/30 bg-white/[0.02] hover:bg-white/[0.04] transition-all duration-300 cursor-default"
              >
                {/* Icon */}
                <div className="w-12 h-12 bg-signal/10 border border-signal/20 rounded-xl flex items-center justify-center mb-6 group-hover:bg-signal/15 transition-colors duration-300">
                  <feature.icon size={20} className="text-signal" />
                </div>

                {/* Number */}
                <p className="font-mono text-xs text-white/25 tracking-widest uppercase mb-3">
                  {feature.step}
                </p>
                <h3 className="font-display text-xl font-bold tracking-tight mb-3 text-white group-hover:text-signal transition-colors duration-300">
                  {feature.title}
                </h3>
                <p className="text-white/55 leading-relaxed text-sm">
                  {feature.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section id="how-it-works" className="py-28 px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          {/* Section header */}
          <div className="flex items-center gap-4 mb-20">
            <h2 className="label-mono text-sm text-ink whitespace-nowrap">
              HOW IT WORKS
            </h2>
            <div className="flex-1 h-px bg-ash" />
            <span className="label-mono text-sm text-graphite">3 STEPS</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
            {/* Connector line (desktop only) */}
            <div className="hidden md:block absolute top-[22px] left-[calc(16.67%+24px)] right-[calc(16.67%+24px)] h-px bg-ash" />

            {PROCESS_STEPS.map((step, i) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12, duration: 0.5 }}
                className="relative"
              >
                {/* Step dot */}
                <div className="w-11 h-11 rounded-full border-2 border-ash bg-paper flex items-center justify-center mb-6 relative z-10">
                  <step.icon size={16} className="text-graphite" />
                </div>

                <span className="font-display text-5xl font-bold text-ash block mb-4">
                  {step.step}.
                </span>
                <h3 className="font-display text-2xl font-bold tracking-tight mb-3 text-ink">
                  {step.title}
                </h3>
                <p className="text-graphite leading-relaxed text-sm">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Why EasyResume ── */}
      <section className="bg-ink text-white py-20 px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55 }}
            >
              <p className="label-mono text-xs text-white/30 mb-6 tracking-[0.2em]">WHY EASYRESUME</p>
              <h2 className="font-display text-4xl md:text-5xl font-bold tracking-tight text-white leading-[1.05] mb-6">
                Stop sending the
                <br />
                <span className="text-signal">same resume</span>
                <br />
                everywhere.
              </h2>
              <p className="text-white/55 leading-relaxed mb-8">
                Most job seekers send one generic resume to every role. EasyResume
                gives you the structure to create a rich master and rapidly generate
                job-specific versions — so you always put your most relevant work forward.
              </p>
              <Link href="/register">
                <Button
                  size="lg"
                  className="bg-signal hover:bg-signal/90 text-white border-0 cursor-pointer flex items-center gap-2 rounded-xl font-mono text-sm uppercase tracking-wider px-6"
                >
                  Build Your Master Resume <ArrowRight size={16} />
                </Button>
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="space-y-4"
            >
              {[
                { label: "One master source of truth", desc: "All your experience in one place" },
                { label: "Keyword matching built-in", desc: "Beat applicant tracking systems" },
                { label: "Instant PDF export", desc: "Professional formatting, always" },
                { label: "Unlimited job versions", desc: "Clone and customize in minutes" },
              ].map((item, i) => (
                <div
                  key={item.label}
                  className="flex items-start gap-4 p-5 rounded-xl border border-white/8 bg-white/[0.02] hover:bg-white/[0.04] transition-colors duration-200"
                >
                  <div className="mt-0.5 w-6 h-6 shrink-0 rounded-full bg-signal/15 border border-signal/25 flex items-center justify-center">
                    <CheckCircle size={12} className="text-signal" />
                  </div>
                  <div>
                    <p className="font-display text-sm font-bold text-white tracking-tight">{item.label}</p>
                    <p className="text-white/45 text-xs font-mono mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Message from the Creator ── */}
      <section className="border-t border-ash py-24 px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <p className="label-mono text-xs text-graphite mb-8 tracking-[0.2em]">
              MESSAGE FROM THE CREATOR
            </p>

            {/* Quote */}
            <div className="relative mb-8">
              <span className="font-display text-8xl leading-none text-ash absolute -top-4 left-1/2 -translate-x-1/2 select-none">&ldquo;</span>
              <p className="font-display text-2xl md:text-3xl font-bold tracking-tight text-ink leading-snug pt-8 relative z-10">
                Aim is One Master Resume,<br />Unlimited Tailored Resumes.
              </p>
            </div>

            <p className="label-mono text-graphite mb-8">
              RISHU RAJ GAUTAM · ASSOCIATE DATA SCIENTIST
            </p>

            {/* Social Links */}
            <div className="flex items-center justify-center gap-4">
              {[
                {
                  href: "https://linkedin.com/in/rishurajgautam",
                  label: "LinkedIn",
                  icon: (
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                    </svg>
                  ),
                },
                {
                  href: "https://youtube.com/@myowncampus",
                  label: "YouTube",
                  icon: (
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                    </svg>
                  ),
                },
                {
                  href: "https://www.instagram.com/rishu.init/",
                  label: "Instagram",
                  icon: (
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                    </svg>
                  ),
                },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 rounded-full border border-ash text-graphite hover:border-signal hover:text-signal transition-all duration-200 text-xs font-mono cursor-pointer"
                >
                  {social.icon}
                  {social.label}
                </a>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="bg-ink py-24 px-6 lg:px-8 relative overflow-hidden">
        {/* Decorative glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-signal/8 rounded-full blur-3xl" />

        <div className="max-w-4xl mx-auto text-center relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <p className="label-mono text-xs text-white/30 mb-5 tracking-[0.2em]">READY TO START?</p>
            <h2 className="font-display text-4xl md:text-6xl font-bold tracking-tight text-white leading-[1.0] mb-4">
              Your next job starts
              <br />
              with a better resume.
            </h2>
            <p className="text-white/50 mb-10 font-mono text-sm">Free to use. No credit card. No limits.</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register">
                <Button
                  size="lg"
                  className="bg-signal hover:bg-signal/90 text-white border-0 cursor-pointer flex items-center gap-2 rounded-xl font-mono text-sm uppercase tracking-wider px-8 py-3"
                >
                  Get Started Free <ArrowRight size={16} />
                </Button>
              </Link>
              <Link href="/login">
                <Button
                  variant="wire"
                  size="lg"
                  className="border-white/20 text-white/70 hover:bg-white/5 hover:text-white cursor-pointer rounded-xl font-mono text-sm uppercase tracking-wider px-8 py-3"
                >
                  Sign In
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-ink border-t border-white/5 text-white/40 py-8 px-6 lg:px-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-mono uppercase tracking-widest">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-signal/80 rounded-md flex items-center justify-center">
              <FileText size={10} className="text-white" />
            </div>
            <span>EASYRESUME · 2026</span>
          </div>
          <div className="flex gap-6">
            <Link href="#" className="hover:text-white transition-colors cursor-pointer">
              Privacy
            </Link>
            <Link href="#" className="hover:text-white transition-colors cursor-pointer">
              Terms
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
