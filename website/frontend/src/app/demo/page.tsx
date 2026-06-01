"use client";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import PageTransition from "@/components/ui/PageTransition";
import SectionHeading from "@/components/ui/SectionHeading";
import DatasetTabs, { type Dataset } from "@/components/demo/DatasetTabs";
import MetricCards from "@/components/demo/MetricCards";
import AblationChart from "@/components/demo/AblationChart";
import FeatureImportanceChart from "@/components/demo/FeatureImportanceChart";
import CalibrationCurve from "@/components/demo/CalibrationCurve";
import ReasonCodes from "@/components/demo/ReasonCodes";
import {
  loadHomeCreditData,
  loadUCIData,
  loadFicoData,
  loadFannieData,
  loadFreddieData,
  loadHMDAData,
  homeCreditAblationBars,
  uciAblationBars,
  ficoAblationBars,
  mortgageAblationBars,
  homeCreditMetricCards,
  uciMetricCards,
  ficoMetricCards,
  mortgageMetricCards,
  hmdaMetricCards,
} from "@/lib/data";
import type { HomeCreditData, UCICreditCardData, FicoHelocData, MortgageData, HMDAData } from "@/lib/types";

function DemoContent() {
  const params = useSearchParams();
  const router = useRouter();
  const raw = params.get("dataset") ?? "home_credit";
  const activeDataset = (["home_credit","uci","fico","fannie","freddie","hmda"].includes(raw) ? raw : "home_credit") as Dataset;

  const [homeData, setHomeData] = useState<HomeCreditData | null>(null);
  const [uciData,  setUciData]  = useState<UCICreditCardData | null>(null);
  const [ficoData, setFicoData] = useState<FicoHelocData | null>(null);
  const [fannieData, setFannieData] = useState<MortgageData | null>(null);
  const [freddieData, setFreddieData] = useState<MortgageData | null>(null);
  const [hmdaData, setHmdaData] = useState<HMDAData | null>(null);
  const [loading,  setLoading]  = useState(false);

  useEffect(() => {
    setLoading(true);
    const p: Promise<void>[] = [];
    if (activeDataset === "home_credit" && !homeData) p.push(loadHomeCreditData().then(setHomeData));
    if (activeDataset === "uci"         && !uciData)  p.push(loadUCIData().then(setUciData));
    if (activeDataset === "fico"        && !ficoData) p.push(loadFicoData().then(setFicoData));
    if (activeDataset === "fannie"      && !fannieData) p.push(loadFannieData().then(setFannieData));
    if (activeDataset === "freddie"     && !freddieData) p.push(loadFreddieData().then(setFreddieData));
    if (activeDataset === "hmda"        && !hmdaData) p.push(loadHMDAData().then(setHmdaData));
    Promise.all(p).finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeDataset]);

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <SectionHeading title="Interactive Results Dashboard" subtitle="Explore validation findings across credit, mortgage, explainability, and fair-lending case studies." />
        <DatasetTabs active={activeDataset} onChange={(d) => router.push(`/demo?dataset=${d}`, { scroll: false })} />

        {loading && <div className="flex items-center justify-center py-24 text-fore2">Loading dataset…</div>}

        {activeDataset === "home_credit" && homeData && (
          <div>
            <div className="mb-6 flex items-center gap-3">
              <span className="text-xs font-semibold px-3 py-1 rounded-full badge-warning">NEGATIVE FINDING</span>
              <span className="text-sm text-fore2">Temporal PD feature adds no material lift over static + aggregated baseline</span>
            </div>
            <MetricCards cards={homeCreditMetricCards(homeData)} />
            <AblationChart data={homeCreditAblationBars(homeData)} yDomain={[0.60,0.80]} title="Model Ablation — Test & Validation AUC" />
            <FeatureImportanceChart data={homeData.feature_importance.baseline_top} title="Baseline Model — Top Feature Importance" />
          </div>
        )}

        {activeDataset === "uci" && uciData && (
          <div>
            <div className="mb-6 flex items-center gap-3">
              <span className="text-xs font-semibold px-3 py-1 rounded-full badge-positive">POSITIVE FINDING</span>
              <span className="text-sm text-fore2">Payment history adds +0.174 AUC lift — statistically significant (p ≈ 0)</span>
            </div>
            <MetricCards cards={uciMetricCards(uciData)} />
            <AblationChart data={uciAblationBars(uciData)} yDomain={[0.58,0.80]} title="Model Ablation — Feature-Set Comparison" />
            <FeatureImportanceChart data={uciData.best_model.top_features} title="Best Model — Top Feature Importance" />
            <CalibrationCurve eceUncal={uciData.best_model.ece_uncalibrated} eceCal={uciData.best_model.ece_calibrated} brierUncal={uciData.best_model.brier_uncalibrated} brierCal={uciData.best_model.brier_calibrated} pngSrc="/figures/uci_credit_card_calibration.png" title="Calibration Analysis — Best Model" />
          </div>
        )}

        {activeDataset === "fico" && ficoData && (
          <div>
            <div className="mb-6 flex items-center gap-3">
              <span className="text-xs font-semibold px-3 py-1 rounded-full badge-violet">EXPLAINABILITY</span>
              <span className="text-sm text-fore2">Richer HELOC attributes improve AUC +0.035 and enable adverse-action reason codes</span>
            </div>
            <MetricCards cards={ficoMetricCards(ficoData)} />
            <AblationChart data={ficoAblationBars(ficoData)} yDomain={[0.74,0.83]} title="Model Variant Comparison — AUC" />
            <FeatureImportanceChart data={ficoData.best_model.top_features} title="Best Model — Top Feature Importance" />
            <ReasonCodes topReasons={ficoData.reason_codes.top_reasons} examples={ficoData.reason_codes.high_risk_examples} />
          </div>
        )}

        {activeDataset === "fannie" && fannieData && (
          <div>
            <div className="mb-6 flex items-center gap-3">
              <span className="text-xs font-semibold px-3 py-1 rounded-full badge-positive">MORTGAGE TEMPORAL</span>
              <span className="text-sm text-fore2">First-12-month performance lifts AUC to 0.9364 on Fannie Mae</span>
            </div>
            <MetricCards cards={mortgageMetricCards(fannieData)} />
            <AblationChart data={mortgageAblationBars(fannieData)} yDomain={[0.72,0.96]} title="Fannie Mae — Origination vs First-12-Month Performance" />
            <FeatureImportanceChart data={fannieData.variants.origination_plus_first_12mo_performance.top_features} title="Hybrid Model — Top Feature Importance" />
            <CalibrationCurve eceUncal={fannieData.variants.origination_plus_first_12mo_performance.ece_uncalibrated} eceCal={fannieData.variants.origination_plus_first_12mo_performance.ece_calibrated} brierUncal={fannieData.variants.origination_plus_first_12mo_performance.brier_uncalibrated} brierCal={fannieData.variants.origination_plus_first_12mo_performance.brier_calibrated} pngSrc="/figures/fannie_mae_2018_2019_calibration.png" title="Calibration Analysis — Fannie Mae Hybrid" />
          </div>
        )}

        {activeDataset === "freddie" && freddieData && (
          <div>
            <div className="mb-6 flex items-center gap-3">
              <span className="text-xs font-semibold px-3 py-1 rounded-full badge-positive">GSE REPLICATION</span>
              <span className="text-sm text-fore2">The same mortgage temporal-risk pattern replicates on Freddie Mac</span>
            </div>
            <MetricCards cards={mortgageMetricCards(freddieData)} />
            <AblationChart data={mortgageAblationBars(freddieData)} yDomain={[0.72,0.96]} title="Freddie Mac — Origination vs First-12-Month Performance" />
            <FeatureImportanceChart data={freddieData.variants.origination_plus_first_12mo_performance.top_features} title="Hybrid Model — Top Feature Importance" />
            <CalibrationCurve eceUncal={freddieData.variants.origination_plus_first_12mo_performance.ece_uncalibrated} eceCal={freddieData.variants.origination_plus_first_12mo_performance.ece_calibrated} brierUncal={freddieData.variants.origination_plus_first_12mo_performance.brier_uncalibrated} brierCal={freddieData.variants.origination_plus_first_12mo_performance.brier_calibrated} pngSrc="/figures/freddie_mac_2018_2019_calibration.png" title="Calibration Analysis — Freddie Mac Hybrid" />
          </div>
        )}

        {activeDataset === "hmda" && hmdaData && (
          <div>
            <div className="mb-6 flex items-center gap-3">
              <span className="text-xs font-semibold px-3 py-1 rounded-full badge-violet">FAIR-LENDING ANALYTICS</span>
              <span className="text-sm text-fore2">Approval probability with protected-class fields excluded from model features and reported as segments</span>
            </div>
            <MetricCards cards={hmdaMetricCards(hmdaData)} />
            <FeatureImportanceChart data={hmdaData.model.top_features} title="HMDA Approval Model — Top Feature Importance" />
            <CalibrationCurve eceUncal={hmdaData.model.ece_uncalibrated} eceCal={hmdaData.model.ece_calibrated} brierUncal={hmdaData.model.brier_uncalibrated} brierCal={hmdaData.model.brier_calibrated} pngSrc="/figures/hmda_2024_calibration.png" title="Calibration Analysis — HMDA Approval Model" />
          </div>
        )}
      </div>
    </PageTransition>
  );
}

export default function DemoPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-[60vh] text-fore2">Loading…</div>}>
      <DemoContent />
    </Suspense>
  );
}
