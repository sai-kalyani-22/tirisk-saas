"use client";
import dynamic from "next/dynamic";
import { useRef } from "react";
import { motion } from "framer-motion";
import { Scale, Layers, Users, TrendingUp } from "lucide-react";
import type { LottieRefCurrentProps } from "lottie-react";

const Lottie = dynamic(() => import("lottie-react"), { ssr: false });

// eslint-disable-next-line @typescript-eslint/no-require-imports
const LOTTIE_MAP: Record<string, unknown> = {
  "validation-check.json": require("../../../public/animations/validation-check.json"),
  "audit-report.json": require("../../../public/animations/audit-report.json"),
  "explainability.json": require("../../../public/animations/explainability.json"),
};

const FEATURES = [
  { title: "Statistical Validation", description: "DeLong significance test, bootstrap AUC CIs, and KS statistic on every comparison.", lottieFile: "validation-check.json", iconColor: "text-accent-violet" },
  { title: "Audit-Ready Reports", description: "PDF and Markdown output with executive summaries and regulatory-friendly formatting.", lottieFile: "audit-report.json", iconColor: "text-accent-cyan" },
  { title: "Explainability", description: "SHAP feature importance and adverse-action reason-code explanations for each prediction.", lottieFile: "explainability.json", iconColor: "text-accent-emerald" },
  { title: "Calibration Analysis", description: "Expected Calibration Error, Brier score, and isotonic re-calibration with reliability curves.", icon: Scale, iconColor: "text-amber-500" },
  { title: "Ablation Studies", description: "Systematic feature-set ablations reveal which data sources contribute real predictive value.", icon: Layers, iconColor: "text-accent-violet" },
  { title: "Coverage-Stratified Analysis", description: "Per-segment lift and DeLong tests across data-coverage classes, with no averaged surprises.", icon: Users, iconColor: "text-accent-cyan" },
];

function LottieCard({ lottieFile }: { lottieFile: string }) {
  const ref = useRef<LottieRefCurrentProps>(null);
  const data = LOTTIE_MAP[lottieFile];
  if (!data) return <TrendingUp className="h-7 w-7 text-accent-violet" />;
  return (
    <div className="h-12 w-12"
      onMouseEnter={() => ref.current?.play()}
      onMouseLeave={() => ref.current?.stop()}>
      <Lottie lottieRef={ref} animationData={data} loop={false} autoplay={false} style={{ width: 48, height: 48 }} />
    </div>
  );
}

export default function FeatureGrid() {
  return (
    <section className="relative px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <div className="blob hidden h-[450px] w-[450px] -bottom-20 left-0 bg-accent-emerald/15 opacity-25 sm:block" />
      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="mb-10 text-center sm:mb-12">
          <h2 className="mb-3 text-2xl font-bold gradient-text sm:text-3xl md:text-4xl">Full-Stack Validation Capabilities</h2>
          <p className="mx-auto max-w-2xl text-base leading-7 text-fore2 sm:text-lg">
            Every dimension of model quality: discrimination, calibration, explainability, and statistical significance.
          </p>
        </div>

        <motion.div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
          initial="hidden" whileInView="show" viewport={{ once: true }}
          variants={{ show: { transition: { staggerChildren: 0.08 } } }}>
          {FEATURES.map((f) => (
            <motion.div key={f.title} variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.4 } } }}>
              <div className="card h-full rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 sm:p-6">
                <div className="mb-4">
                  {f.lottieFile
                    ? <LottieCard lottieFile={f.lottieFile} />
                    : f.icon && <div className={`flex h-12 w-12 items-center justify-center rounded-xl elevated ${f.iconColor}`}><f.icon className="h-6 w-6" /></div>
                  }
                </div>
                <h3 className="mb-2 font-semibold text-fore">{f.title}</h3>
                <p className="text-sm leading-relaxed text-fore2">{f.description}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
