import type { ThresholdRow } from "@/lib/types";

export default function ThresholdTable({ rows }: { rows: ThresholdRow[] }) {
  return (
    <div className="card rounded-2xl overflow-hidden mb-8">
      <div className="px-6 py-4" style={{ borderBottom: "1px solid var(--divider)" }}>
        <h3 className="text-sm font-semibold text-fore2">Threshold Performance Table</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ borderBottom: "1px solid var(--divider)" }}>
              {["Threshold","Precision","Recall","F1"].map(h => (
                <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-fore3 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.threshold} style={{ borderBottom: "1px solid var(--divider)", background: i % 2 !== 0 ? "var(--elevated)" : undefined }}>
                <td className="px-6 py-3 font-mono text-accent-violet">{r.threshold.toFixed(2)}</td>
                <td className="px-6 py-3 font-mono text-fore2">{r.precision.toFixed(3)}</td>
                <td className="px-6 py-3 font-mono text-fore2">{r.recall.toFixed(3)}</td>
                <td className="px-6 py-3 font-mono font-semibold text-accent-emerald">{r.f1.toFixed(3)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
