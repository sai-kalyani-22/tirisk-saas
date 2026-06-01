"use client";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import type { ReliabilityCurve } from "@/lib/types";

export default function CalibrationChart({ curve }: { curve: ReliabilityCurve }) {
  const data = curve.bin_centres.map((x, i) => ({ predicted: x, observed: curve.obs_freq[i], perfect: x }));
  return (
    <div className="card rounded-2xl p-6 mb-8">
      <h3 className="text-sm font-semibold text-fore2 mb-1">Reliability Curve</h3>
      <p className="text-xs text-fore3 mb-5">Observed positive rate vs predicted probability (after isotonic calibration)</p>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="predicted" domain={[0,1]} tickFormatter={(v: number) => v.toFixed(1)} tick={{ fontSize: 11 }} height={36}
            label={{ value: "Mean predicted probability", position: "insideBottom", offset: -4, fontSize: 11 }} />
          <YAxis domain={[0,1]} tickFormatter={(v: number) => v.toFixed(1)} tick={{ fontSize: 11 }} width={52}
            label={{ value: "Observed positive rate", angle: -90, position: "insideLeft", fontSize: 11 }} />
          <Tooltip contentStyle={{ background: "var(--tooltip-bg)", border: "1px solid var(--tooltip-border)", borderRadius: 8, color: "var(--text)", fontSize: 12 }}
            formatter={(value, name) => [typeof value === "number" ? value.toFixed(4) : "—", name === "observed" ? "Observed rate" : "Perfect calibration"]} />
          <Line dataKey="perfect"  stroke="var(--chart-tick)" strokeDasharray="5 5" strokeWidth={1} dot={false} name="perfect" />
          <Line dataKey="observed" stroke="#7c3aed" strokeWidth={2.5} dot={{ fill: "#7c3aed", r: 3 }} connectNulls={false} name="observed" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
