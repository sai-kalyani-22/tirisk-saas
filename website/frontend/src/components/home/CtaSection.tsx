"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Zap } from "lucide-react";

export default function CtaSection() {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}
          className="relative rounded-3xl overflow-hidden p-12 text-center card"
          style={{ borderColor: "rgba(124,58,237,0.25)", background: "linear-gradient(135deg, rgba(124,58,237,0.08) 0%, rgba(8,145,178,0.08) 100%)" }}>
          <div className="blob w-80 h-80 -top-20 -left-20 bg-accent-violet/20 opacity-40" />
          <div className="blob w-64 h-64 -bottom-16 -right-16 bg-accent-cyan/20 opacity-30" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent-violet badge-violet rounded-full px-4 py-1.5 mb-6">
              <Zap className="w-3 h-3" /> Get Started Today
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-fore mb-4">
              Ready to validate your <span className="gradient-text">credit model?</span>
            </h2>
            <p className="text-lg text-fore2 max-w-xl mx-auto mb-8">
              Start with our free calibration checker, or request a full validation report.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/calibration"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-accent-violet text-white font-bold text-base hover:bg-accent-violet/90 transition-all shadow-glow">
                Free Calibration Check <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/contact"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl card font-bold text-base text-fore2 hover:text-fore transition-all">
                Request Full Report
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
