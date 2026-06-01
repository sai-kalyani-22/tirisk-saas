"use client";
import Image from "next/image";
import { motion } from "framer-motion";
import { Download, ChevronRight } from "lucide-react";
import type { MetricSentiment } from "@/lib/types";
import { trackReportDownload } from "@/lib/api";

interface Figure { src: string; alt: string; }
interface Props {
  title: string; dataset: string; summary: string;
  metrics: { label: string; value: string; sentiment: MetricSentiment }[];
  pdfPath: string; figures: Figure[];
  onFigureClick: (f: Figure[], i: number) => void;
  finding: "negative" | "positive" | "explainability";
}

const fc = {
  negative:      { border: "rgba(217,119,6,0.25)",    badge: "badge-warning",  label: "NEGATIVE FINDING" },
  positive:      { border: "rgba(5,150,105,0.25)",    badge: "badge-positive", label: "POSITIVE FINDING" },
  explainability:{ border: "rgba(124,58,237,0.25)",   badge: "badge-violet",   label: "EXPLAINABILITY"   },
};

export default function ReportCard({ title, dataset, summary, metrics, pdfPath, figures, onFigureClick, finding }: Props) {
  const f = fc[finding];
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.45 }}
      className="card rounded-2xl overflow-hidden" style={{ borderColor: f.border }}>
      <div className="p-6" style={{ borderBottom: "1px solid var(--divider)" }}>
        <div className="flex items-start justify-between gap-4 mb-3">
          <div>
            <p className="text-xs text-fore3 font-medium mb-1">{dataset}</p>
            <h3 className="text-xl font-bold text-fore">{title}</h3>
          </div>
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${f.badge}`}>{f.label}</span>
        </div>
        <p className="text-sm text-fore2 leading-relaxed">{summary}</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4" style={{ borderBottom: "1px solid var(--divider)" }}>
        {metrics.map((m) => (
          <div key={m.label} className="px-4 py-3" style={{ borderRight: "1px solid var(--divider)" }}>
            <div className="text-xs text-fore3 mb-1">{m.label}</div>
            <div className={`font-bold font-mono tabular-nums ${m.sentiment === "positive" ? "text-accent-emerald" : m.sentiment === "negative" ? "text-amber-500" : "text-fore"}`}>{m.value}</div>
          </div>
        ))}
      </div>

      <div className="p-6">
        <p className="text-xs font-semibold text-fore3 uppercase tracking-wider mb-3">Charts &amp; Figures</p>
        <div className="grid grid-cols-3 gap-3 mb-6">
          {figures.map((fig, idx) => (
            <button key={fig.src} onClick={() => onFigureClick(figures, idx)}
              className="relative aspect-video rounded-xl overflow-hidden elevated border hover:shadow-glow transition-all group"
              style={{ borderColor: "var(--card-border)" }}>
              <Image src={fig.src} alt={fig.alt} fill className="object-cover" unoptimized />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                <ChevronRight className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </button>
          ))}
        </div>
        <a href={pdfPath} download onClick={() => void trackReportDownload(title, "/reports")}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-accent-violet text-white font-semibold text-sm hover:bg-accent-violet/90 transition-colors shadow-glow">
          <Download className="w-4 h-4" /> Download PDF Report
        </a>
      </div>
    </motion.div>
  );
}
