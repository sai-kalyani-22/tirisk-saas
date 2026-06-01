"use client";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import type { FeatureImportanceEntry } from "@/lib/types";

interface Props { data: FeatureImportanceEntry[]; title?: string; maxFeatures?: number; }

export default function FeatureImportanceChart({ data, title = "Feature Importance", maxFeatures = 15 }: Props) {
  const sorted = [...data].sort((a, b) => b.importance - a.importance).slice(0, maxFeatures);
  return (
    <div className="card rounded-2xl p-6 mb-8">
      <h3 className="text-sm font-semibold text-fore2 mb-5">{title}</h3>
      <ResponsiveContainer width="100%" height={Math.max(280, sorted.length * 26)}>
        <BarChart data={sorted} layout="vertical" margin={{ top: 4, right: 40, left: 8, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 11 }} />
          <YAxis type="category" dataKey="feature" width={180} tick={{ fontSize: 11 }} />
          <Tooltip
            contentStyle={{ background: "var(--tooltip-bg)", border: "1px solid var(--tooltip-border)", borderRadius: 8, color: "var(--text)", fontSize: 12 }}
            formatter={(v: number) => [v.toFixed(0), "Importance"]}
          />
          <Bar dataKey="importance" fill="#059669" radius={[0,4,4,0]} maxBarSize={20} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
