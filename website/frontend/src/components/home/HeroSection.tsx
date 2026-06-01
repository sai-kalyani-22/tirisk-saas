"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ChevronRight } from "lucide-react";

const Lottie = dynamic(() => import("lottie-react"), { ssr: false });
// eslint-disable-next-line @typescript-eslint/no-require-imports
const _heroAnim = require("../../../public/animations/hero-pulse.json");

const stagger = { animate: { transition: { staggerChildren: 0.12 } } };
const fadeUp = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

const STATS = [
  { value: "3", label: "Case Studies" },
  { value: "+17.4", label: "AUC Lift (UCI)", suffix: "pp" },
  { value: "p≈0", label: "UCI Significance" },
  { value: "10", label: "Validation Metrics" },
];

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden px-4 pb-14 pt-10 sm:px-6 sm:pb-20 sm:pt-14 lg:px-8 lg:pb-24 lg:pt-16">
      <div className="blob hidden h-[600px] w-[600px] -left-40 -top-40 bg-accent-violet/20 opacity-40 sm:block" />
      <div className="blob hidden h-[500px] w-[500px] -right-32 -top-20 bg-accent-cyan/20 opacity-30 sm:block" />
      <div className="blob hidden h-[400px] w-[400px] bottom-0 left-1/3 bg-accent-violet/15 opacity-25 sm:block" />

      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="flex flex-col items-center gap-8 sm:gap-10 lg:flex-row lg:gap-12">
          <motion.div className="flex-1 text-center lg:text-left" variants={stagger} initial="initial" animate="animate">
            <motion.div variants={fadeUp}>
              <span className="inline-flex max-w-full items-center gap-2 rounded-full px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-accent-violet badge-violet sm:px-4 sm:text-xs">
                Credit-Risk Validation Platform
              </span>
            </motion.div>

            <motion.h1 variants={fadeUp} className="mx-auto mt-5 max-w-xl text-3xl font-extrabold leading-tight text-fore sm:mt-6 sm:text-5xl lg:mx-0 lg:text-6xl">
              Does your credit{" "}
              <span className="gradient-text">model actually</span>{" "}
              work?
            </motion.h1>

            <motion.p variants={fadeUp} className="mx-auto mt-5 max-w-xl text-base leading-7 text-fore2 sm:mt-6 sm:text-lg lg:mx-0">
              TiRisk validates whether credit-risk models add real predictive value,
              are properly calibrated and explainable, and produces documentation to
              support model-risk governance and regulatory review.
            </motion.p>

            <motion.div variants={fadeUp} className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:justify-center lg:justify-start">
              <Link href="/demo"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-violet px-6 py-3 text-sm font-semibold text-white shadow-glow transition-all hover:bg-accent-violet/90">
                View Demo <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/calibration"
                className="card inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-fore2 transition-all hover:text-fore">
                Free Calibration Check <ChevronRight className="h-4 w-4" />
              </Link>
            </motion.div>

            <motion.div variants={fadeUp} className="mt-9 grid grid-cols-2 gap-3 sm:mt-12 sm:grid-cols-4">
              {STATS.map((s) => (
                <div key={s.label} className="card min-h-[76px] rounded-xl p-3 text-center sm:p-4">
                  <div className="text-lg font-bold gradient-text sm:text-xl">{s.value}{s.suffix ?? ""}</div>
                  <div className="mt-1 text-xs text-fore3">{s.label}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>

          <motion.div className="hidden w-full max-w-xs flex-shrink-0 sm:block md:max-w-sm lg:max-w-md xl:max-w-lg"
            initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}>
            <Lottie animationData={_heroAnim} loop autoplay className="w-full animate-float" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
