"use client";
import { motion } from "framer-motion";
import type { MetricCardData } from "@/lib/types";

const sentimentColor: Record<string, string> = {
  positive: "text-accent-emerald",
  negative: "text-amber-500",
  neutral:  "text-fore",
};

export default function MetricCards({ cards }: { cards: MetricCardData[] }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-10">
      {cards.map((c, i) => (
        <motion.div key={c.label}
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: i * 0.06 }}
          className="card rounded-2xl p-4">
          <div className="text-xs text-fore3 mb-2">{c.label}</div>
          <div className={`text-xl font-bold font-mono tabular-nums mb-2 ${sentimentColor[c.sentiment]}`}>{c.value}</div>
          {c.sub && (
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
              c.sentiment === "positive" ? "badge-positive" : c.sentiment === "negative" ? "badge-warning" : "badge-neutral"
            }`}>{c.sub}</span>
          )}
        </motion.div>
      ))}
    </div>
  );
}
