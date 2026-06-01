"use client";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import type { ReasonCode, HighRiskExample } from "@/lib/types";

export default function ReasonCodes({ topReasons, examples }: { topReasons: ReasonCode[]; examples: HighRiskExample[] }) {
  return (
    <div className="mb-8 space-y-6">
      <div className="card rounded-2xl p-6">
        <h3 className="text-sm font-semibold text-fore2 mb-5">Adverse-Action Reason Code Distribution</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={topReasons} layout="vertical" margin={{ top: 4, right: 24, left: 8, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 11 }} />
            <YAxis type="category" dataKey="reason" width={220} tick={{ fontSize: 11 }} />
            <Tooltip contentStyle={{ background: "var(--tooltip-bg)", border: "1px solid var(--tooltip-border)", borderRadius: 8, color: "var(--text)", fontSize: 12 }} formatter={(v: number) => [v, "Count"]} />
            <Bar dataKey="count" fill="#e11d48" radius={[0,4,4,0]} maxBarSize={18} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-fore2 mb-4">High-Risk Applicant Examples</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {examples.slice(0, 3).map((ex, i) => (
            <div key={i} className="card rounded-2xl p-5" style={{ borderColor: "rgba(225,29,72,0.2)" }}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-fore3">Applicant #{ex.row_position}</span>
                <span className="text-xs font-semibold badge-rose px-2 py-0.5 rounded-full">
                  {(ex.predicted_bad_probability * 100).toFixed(1)}% risk
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {ex.reasons.map((r, j) => <span key={j} className="text-xs badge-rose px-2 py-0.5 rounded-full">{r.reason}</span>)}
              </div>
              <div className="text-xs text-fore3">
                Actual: <span className={ex.actual_bad ? "text-accent-rose font-medium" : "text-accent-emerald font-medium"}>{ex.actual_bad ? "Default" : "Good"}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
