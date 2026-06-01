"use client";
import dynamic from "next/dynamic";
import { useRef } from "react";
import type { LottieRefCurrentProps } from "lottie-react";
import { CheckCircle2 } from "lucide-react";

const Lottie = dynamic(() => import("lottie-react"), { ssr: false });

// eslint-disable-next-line @typescript-eslint/no-require-imports
const LOTTIE_MAP: Record<string, unknown> = {
  "validation-check.json": require("../../../public/animations/validation-check.json"),
  "audit-report.json":     require("../../../public/animations/audit-report.json"),
  "explainability.json":   require("../../../public/animations/explainability.json"),
};
function getLottieData(name: string) { return LOTTIE_MAP[name] ?? null; }

interface Props { title: string; subtitle: string; bullets: string[]; lottieFile?: string; accentColor: string; }

export default function ServiceCard({ title, subtitle, bullets, lottieFile, accentColor }: Props) {
  const ref = useRef<LottieRefCurrentProps>(null);
  const anim = lottieFile ? getLottieData(lottieFile) : null;
  return (
    <div className="card rounded-2xl p-7 h-full transition-all duration-300 hover:-translate-y-1"
      onMouseEnter={() => ref.current?.play()} onMouseLeave={() => ref.current?.stop()}>
      <div className="mb-5">
        {anim ? <Lottie lottieRef={ref} animationData={anim} loop={false} autoplay={false} style={{ width: 56, height: 56 }} />
               : <div className="w-14 h-14 rounded-2xl elevated flex items-center justify-center text-2xl">📊</div>}
      </div>
      <h3 className={`text-xl font-bold mb-2 ${accentColor}`}>{title}</h3>
      <p className="text-sm text-fore2 mb-5 leading-relaxed">{subtitle}</p>
      <ul className="space-y-2.5">
        {bullets.map((b) => (
          <li key={b} className="flex items-start gap-2.5 text-sm text-fore2">
            <CheckCircle2 className="w-4 h-4 text-accent-emerald flex-shrink-0 mt-0.5" /> {b}
          </li>
        ))}
      </ul>
    </div>
  );
}
