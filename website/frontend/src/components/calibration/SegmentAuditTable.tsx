import type { SegmentMetric } from "@/lib/types";

export default function SegmentAuditTable({ rows }: { rows: SegmentMetric[] }) {
  return (
    <div className="card rounded-2xl overflow-hidden mb-8">
      <div className="px-6 py-4" style={{ borderBottom: "1px solid var(--divider)" }}>
        <h3 className="text-sm font-semibold text-fore2">Segment Performance Audit</h3>
        <p className="text-xs text-fore3 mt-1">
          Discrimination and outcome rates by segment. AUC is shown only where a segment has
          enough rows and both classes.
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ borderBottom: "1px solid var(--divider)" }}>
              {["Segment", "N", "Positive Rate", "Mean Predicted", "AUC"].map((h) => (
                <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-fore3 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.segment} style={{ borderBottom: "1px solid var(--divider)", background: i % 2 !== 0 ? "var(--elevated)" : undefined }}>
                <td className="px-6 py-3 font-medium text-fore">{r.segment}</td>
                <td className="px-6 py-3 font-mono text-fore2">{r.n.toLocaleString()}</td>
                <td className="px-6 py-3 font-mono text-fore2">{(r.positive_rate * 100).toFixed(2)}%</td>
                <td className="px-6 py-3 font-mono text-fore2">{(r.mean_predicted * 100).toFixed(2)}%</td>
                <td className="px-6 py-3 font-mono font-semibold text-accent-violet">
                  {r.auc === null ? <span className="text-fore3 font-normal">n/a</span> : r.auc.toFixed(4)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
