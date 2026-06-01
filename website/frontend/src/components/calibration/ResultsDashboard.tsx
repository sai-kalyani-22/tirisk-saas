"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, AlertTriangle } from "lucide-react";
import CalibrationChart from "./CalibrationChart";
import ThresholdTable from "./ThresholdTable";
import SegmentAuditTable from "./SegmentAuditTable";
import type { CalibrationApiResponse } from "@/lib/types";

const Lottie = dynamic(() => import("lottie-react"), { ssr: false });
// eslint-disable-next-line @typescript-eslint/no-require-imports
const _successAnim = require("../../../public/animations/success-checkmark.json");
function getLottieData() { return _successAnim ?? null; }

const METRICS = (r: CalibrationApiResponse) => [
  { label: "AUC",         value: r.auc.toFixed(4),       sub: `CI [${r.auc_ci_lo.toFixed(3)}, ${r.auc_ci_hi.toFixed(3)}]`, color: "text-accent-violet" },
  { label: "KS Statistic",value: r.ks.toFixed(4),        sub: "Max separation",       color: "text-accent-cyan" },
  { label: "Gini",        value: r.gini.toFixed(4),      sub: "= 2×AUC − 1",          color: "text-accent-cyan" },
  { label: "Brier (cal)", value: r.brier_cal.toFixed(4), sub: `vs ${r.brier_uncal.toFixed(4)} uncal.`, color: "text-accent-emerald" },
  { label: "ECE (cal)",   value: r.ece_cal.toFixed(4),   sub: `vs ${r.ece_uncal.toFixed(4)} uncal.`,  color: "text-accent-emerald" },
];

export default function ResultsDashboard({ result }: { result: CalibrationApiResponse }) {
  const anim = getLottieData();
  const warnings = result.data_readiness?.warnings ?? [];
  const segments = result.segment_audit ?? null;
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <div className="text-center mb-10">
        {anim && <div className="flex justify-center mb-2"><Lottie animationData={anim} loop={false} autoplay style={{ width: 80, height: 80 }} /></div>}
        <h3 className="text-2xl font-bold gradient-text mb-2">Analysis Complete</h3>
        <p className="text-fore2 text-sm">
          {result.n_rows.toLocaleString()} rows · {result.n_positives.toLocaleString()} positives ({(result.positive_rate * 100).toFixed(1)}% positive rate) · CI approx. (n=200 bootstrap)
        </p>
      </div>

      {warnings.length > 0 && (
        <div className="card rounded-2xl p-5 mb-8" style={{ borderColor: "rgba(217,119,6,0.3)" }}>
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <span className="text-sm font-semibold text-fore">Data readiness notes</span>
          </div>
          <ul className="space-y-1">
            {warnings.map((w) => (
              <li key={w} className="text-xs text-fore2 leading-relaxed">• {w}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        {METRICS(result).map((m) => (
          <div key={m.label} className="card rounded-2xl p-4">
            <div className="text-xs text-fore3 mb-2">{m.label}</div>
            <div className={`text-2xl font-bold font-mono tabular-nums ${m.color}`}>{m.value}</div>
            <div className="text-xs text-fore3 mt-1">{m.sub}</div>
          </div>
        ))}
      </div>

      <CalibrationChart curve={result.reliability_curve} />
      <ThresholdTable rows={result.threshold_table} />
      {segments && segments.length > 0 && <SegmentAuditTable rows={segments} />}

      {result.methodology_version && (
        <p className="text-center text-xs text-fore3 mb-8">
          Methodology v{result.methodology_version} · input fingerprint{" "}
          <span className="font-mono">{result.input_sha256?.slice(0, 12)}</span> · reproducible
        </p>
      )}

      <div className="text-center mt-8 p-8 card rounded-2xl">
        <h4 className="text-lg font-bold text-fore mb-2">Want a full validation report?</h4>
        <p className="text-sm text-fore2 mb-5">Ablation studies, DeLong tests, feature importance, and an audit-ready PDF.</p>
        <Link href="/contact" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-accent-violet text-white font-semibold text-sm hover:bg-accent-violet/90 transition-colors shadow-glow">
          Get a Full Report <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </motion.div>
  );
}
