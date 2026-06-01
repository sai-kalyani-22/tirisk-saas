"use client";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import type { AblationBarEntry } from "@/lib/types";

interface Props { data: AblationBarEntry[]; yDomain: [number, number]; title?: string; }

export default function AblationChart({ data, yDomain, title = "Ablation AUC" }: Props) {
  return (
    <div className="card rounded-2xl p-6 mb-8">
      <h3 className="text-sm font-semibold text-fore2 mb-5">{title}</h3>
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 40 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="name" angle={-35} textAnchor="end" interval={0} height={60} tick={{ fontSize: 11 }} />
          <YAxis domain={yDomain} tickFormatter={(v: number) => v.toFixed(3)} width={60} tick={{ fontSize: 11 }} />
          <Tooltip
            contentStyle={{ background: "var(--tooltip-bg)", border: "1px solid var(--tooltip-border)", borderRadius: 8, color: "var(--text)", fontSize: 12 }}
            formatter={(v: number, n: string) => [v.toFixed(4), n === "test_auc" ? "Test AUC" : "Val AUC"]}
          />
          <Legend formatter={(v) => <span style={{ fontSize: 12 }}>{v === "test_auc" ? "Test AUC" : "Val AUC"}</span>} />
          <Bar dataKey="test_auc" fill="#7c3aed" radius={[4,4,0,0]} maxBarSize={32} />
          <Bar dataKey="val_auc"  fill="#0891b2" radius={[4,4,0,0]} maxBarSize={32} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
