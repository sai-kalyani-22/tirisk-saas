"use client";
import dynamic from "next/dynamic";
import { AnimatePresence } from "framer-motion";
import PageTransition from "@/components/ui/PageTransition";
import SectionHeading from "@/components/ui/SectionHeading";
import UploadZone from "@/components/calibration/UploadZone";
import EmailGate from "@/components/calibration/EmailGate";
import ResultsDashboard from "@/components/calibration/ResultsDashboard";
import { useCalibrationUpload } from "@/hooks/useCalibrationUpload";

const Lottie = dynamic(() => import("lottie-react"), { ssr: false });
// eslint-disable-next-line @typescript-eslint/no-require-imports
const _spinnerAnim = require("../../../public/animations/loading-spinner.json");
function getSpinnerData() { return _spinnerAnim ?? null; }

export default function CalibrationPage() {
  const { state, upload, confirmEmail, reset } = useCalibrationUpload();
  const spinner = getSpinnerData();

  return (
    <PageTransition>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <SectionHeading title="Free Calibration Checker" subtitle="Upload a CSV with y_true and y_prob or y_score columns. Get AUC, KS, Gini, Brier, ECE, a calibration curve, and threshold table instantly." />

        {state.phase === "idle" && <UploadZone onFile={upload} />}

        {state.phase === "uploading" && (
          <div className="flex flex-col items-center justify-center py-24 gap-6">
            {spinner ? <Lottie animationData={spinner} loop autoplay style={{ width: 120, height: 120 }} />
                     : <div className="w-12 h-12 rounded-full border-2 border-accent-violet border-t-transparent animate-spin" />}
            <p className="text-fore2 text-sm animate-pulse">Analyzing your model…</p>
          </div>
        )}

        <AnimatePresence>{state.phase === "awaiting_email" && <EmailGate onConfirm={confirmEmail} />}</AnimatePresence>

        {state.phase === "success" && (
          <>
            <ResultsDashboard result={state.result} />
            <div className="text-center mt-6">
              <button onClick={reset} className="text-sm text-fore2 hover:text-fore underline underline-offset-2 transition-colors">Analyze another file</button>
            </div>
          </>
        )}

        {state.phase === "error" && (
          <div className="max-w-xl mx-auto text-center py-16">
            <div className="w-14 h-14 rounded-2xl card flex items-center justify-center mx-auto mb-4"><span className="text-2xl">⚠</span></div>
            <h3 className="text-lg font-semibold text-fore mb-2">Analysis failed</h3>
            <p className="text-sm text-amber-500 mb-6">{state.message}</p>
            <button onClick={reset} className="px-5 py-2.5 rounded-xl card text-fore text-sm font-medium hover:shadow-card transition-all">Try Again</button>
          </div>
        )}
      </div>
    </PageTransition>
  );
}
