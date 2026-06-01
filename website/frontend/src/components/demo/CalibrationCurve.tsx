import Image from "next/image";

interface Props { eceUncal: number; eceCal: number; brierUncal?: number; brierCal?: number; pngSrc?: string; title?: string; }

function Scalar({ label, value, good, bad }: { label: string; value: string; good?: boolean; bad?: boolean }) {
  const color = good ? "text-accent-emerald" : bad ? "text-amber-500" : "text-fore";
  return (
    <div className="elevated rounded-xl p-4">
      <div className="text-xs text-fore3 mb-1">{label}</div>
      <div className={`text-xl font-bold font-mono tabular-nums ${color}`}>{value}</div>
    </div>
  );
}

export default function CalibrationCurve({ eceUncal, eceCal, brierUncal, brierCal, pngSrc, title = "Calibration Analysis" }: Props) {
  return (
    <div className="card rounded-2xl p-6 mb-8">
      <h3 className="text-sm font-semibold text-fore2 mb-5">{title}</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Scalar label="ECE (uncal.)" value={eceUncal.toFixed(4)} bad />
        <Scalar label="ECE (cal.)"   value={eceCal.toFixed(4)}   good />
        {brierUncal !== undefined && <Scalar label="Brier (uncal.)" value={brierUncal.toFixed(4)} />}
        {brierCal   !== undefined && <Scalar label="Brier (cal.)"   value={brierCal.toFixed(4)}   good />}
      </div>
      {pngSrc && (
        <div className="relative w-full h-64 md:h-80 rounded-xl overflow-hidden elevated">
          <Image src={pngSrc} alt="Calibration curve" fill className="object-contain p-2" unoptimized />
        </div>
      )}
    </div>
  );
}
