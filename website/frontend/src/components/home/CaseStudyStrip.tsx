"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, TrendingDown, TrendingUp, Brain } from "lucide-react";

const CASES = [
  {
    borderColor: "rgba(217,119,6,0.3)",
    badgeCls: "badge-warning",
    badge: "NEGATIVE FINDING",
    icon: TrendingDown,
    iconCls: "text-amber-500",
    dataset: "Home Credit",
    title: "Temporal PD Adds No Lift",
    base: "0.7756",
    chal: "0.7755",
    lift: "-0.000078",
    liftPos: false,
    pval: "p = 0.9447",
    pPos: false,
    body: "TiRisk correctly detects that a deep-learning PD feature adds no incremental value over static + aggregated features.",
    href: "/demo?dataset=home_credit",
  },
  {
    borderColor: "rgba(5,150,105,0.3)",
    badgeCls: "badge-positive",
    badge: "POSITIVE FINDING",
    icon: TrendingUp,
    iconCls: "text-accent-emerald",
    dataset: "UCI Credit Card",
    title: "Payment History Adds +0.174 AUC",
    base: "0.6062",
    chal: "0.7805",
    lift: "+0.1743",
    liftPos: true,
    pval: "p = 0.000",
    pPos: true,
    body: "Payment-history features add strong, statistically significant lift. TiRisk proves when additional data materially improves a model.",
    href: "/demo?dataset=uci",
  },
  {
    borderColor: "rgba(124,58,237,0.3)",
    badgeCls: "badge-violet",
    badge: "EXPLAINABILITY",
    icon: Brain,
    iconCls: "text-accent-violet",
    dataset: "FICO HELOC",
    title: "Reason-Code Adverse Action",
    base: "0.7564",
    chal: "0.7922",
    lift: "+0.0349",
    liftPos: true,
    pval: "p = 9e-10",
    pPos: true,
    body: "Richer HELOC attributes improve AUC and enable adverse-action reason-code explanations to support fair-lending and adverse-action review.",
    href: "/demo?dataset=fico",
  },
];

export default function CaseStudyStrip() {
  return (
    <section className="relative px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <div className="blob hidden h-[400px] w-[400px] right-0 top-0 bg-accent-cyan/15 opacity-30 sm:block" />
      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="mb-10 text-center sm:mb-12">
          <h2 className="mb-3 text-2xl font-bold gradient-text sm:text-3xl md:text-4xl">Three Outcomes. One Platform.</h2>
          <p className="mx-auto max-w-2xl text-base leading-7 text-fore2 sm:text-lg">
            Real datasets. Real metrics. Honest findings across positive, negative, and explainability-focused cases.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {CASES.map((c, i) => (
            <motion.div key={c.dataset}
              initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.45, delay: i * 0.1 }}
              className="card flex h-full flex-col rounded-2xl p-5 sm:p-6"
              style={{ borderColor: c.borderColor }}>
              <div className="mb-4 flex items-start justify-between gap-3">
                <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold sm:text-xs ${c.badgeCls}`}>{c.badge}</span>
                <c.icon className={`h-5 w-5 flex-shrink-0 ${c.iconCls}`} />
              </div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wider text-fore3">{c.dataset}</p>
              <h3 className="mb-4 text-lg font-bold text-fore">{c.title}</h3>

              <div className="mb-3 flex items-center gap-3 rounded-xl p-3 elevated">
                <div className="flex-1 text-center">
                  <div className="text-xs text-fore3">Baseline AUC</div>
                  <div className="font-mono text-lg font-bold text-fore2">{c.base}</div>
                </div>
                <ArrowRight className="h-4 w-4 text-fore3" />
                <div className="flex-1 text-center">
                  <div className="text-xs text-fore3">Challenger AUC</div>
                  <div className="font-mono text-lg font-bold text-fore">{c.chal}</div>
                </div>
              </div>

              <div className="mb-4 flex flex-wrap gap-2">
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${c.liftPos ? "badge-positive" : "badge-warning"}`}>
                  Lift {c.lift}
                </span>
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${c.pPos ? "badge-positive" : "badge-warning"}`}>
                  {c.pval}
                </span>
              </div>

              <p className="mb-5 flex-1 text-sm leading-relaxed text-fore2">{c.body}</p>
              <Link href={c.href} className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-accent-violet transition-colors hover:text-accent-violet/80">
                See Full Demo <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
