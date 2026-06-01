"use client";
import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import PageTransition from "@/components/ui/PageTransition";
import SectionHeading from "@/components/ui/SectionHeading";
import ReportCard from "@/components/reports/ReportCard";
import FigureGallery from "@/components/reports/FigureGallery";

interface Figure {
  src: string;
  alt: string;
}

const REPORTS = [
  {
    title: "Temporal PD Validation Study",
    dataset: "Home Credit Default Risk",
    finding: "negative" as const,
    summary:
      "A coverage-aware temporal PD feature does not add material lift (−0.000078 AUC, p=0.9447) over a strong static + aggregated LightGBM baseline. Demonstrates TiRisk's ability to detect null results.",
    metrics: [
      { label: "Baseline AUC", value: "0.7756", sentiment: "neutral" as const },
      { label: "Hybrid AUC", value: "0.7755", sentiment: "neutral" as const },
      { label: "Lift", value: "−0.000078", sentiment: "negative" as const },
      { label: "DeLong p", value: "0.9447", sentiment: "negative" as const },
    ],
    pdfPath: "/reports/home_credit_validation_report.pdf",
    figures: [
      { src: "/figures/home_credit_ablation_auc.png", alt: "Home Credit — Ablation AUC" },
      { src: "/figures/home_credit_coverage_lift.png", alt: "Home Credit — Coverage Lift" },
      { src: "/figures/home_credit_hybrid_feature_importance.png", alt: "Home Credit — Feature Importance" },
    ],
  },
  {
    title: "Payment History Lift Validation",
    dataset: "UCI Default of Credit Card Clients",
    finding: "positive" as const,
    summary:
      "Payment-history features add strong, statistically significant lift (+0.174 AUC, p≈0). Isotonic calibration reduces ECE from 0.196 to 0.012. A clear positive validation case for behavioral data.",
    metrics: [
      { label: "Baseline AUC", value: "0.6062", sentiment: "neutral" as const },
      { label: "Best Model AUC", value: "0.7805", sentiment: "positive" as const },
      { label: "Lift", value: "+0.1743", sentiment: "positive" as const },
      { label: "ECE (cal.)", value: "0.0116", sentiment: "positive" as const },
    ],
    pdfPath: "/reports/uci_credit_card_validation_report.pdf",
    figures: [
      { src: "/figures/uci_credit_card_ablation_auc.png", alt: "UCI — Ablation AUC" },
      { src: "/figures/uci_credit_card_calibration.png", alt: "UCI — Calibration Curve" },
      { src: "/figures/uci_credit_card_feature_importance.png", alt: "UCI — Feature Importance" },
    ],
  },
  {
    title: "HELOC Explainability & Reason-Code Report",
    dataset: "FICO HELOC",
    finding: "explainability" as const,
    summary:
      "Richer HELOC attributes improve AUC +0.035 (p=9×10⁻¹⁰) over ExternalRiskEstimate alone. Generates adverse-action reason-code explanations aligned with regulatory adverse-action letter requirements.",
    metrics: [
      { label: "Baseline AUC", value: "0.7564", sentiment: "neutral" as const },
      { label: "Best Model AUC", value: "0.7922", sentiment: "positive" as const },
      { label: "Lift", value: "+0.0349", sentiment: "positive" as const },
      { label: "DeLong p", value: "9×10⁻¹⁰", sentiment: "positive" as const },
    ],
    pdfPath: "/reports/fico_heloc_validation_report.pdf",
    figures: [
      { src: "/figures/fico_heloc_variant_auc.png", alt: "FICO — Variant AUC" },
      { src: "/figures/fico_heloc_feature_importance.png", alt: "FICO — Feature Importance" },
      { src: "/figures/fico_heloc_reason_codes.png", alt: "FICO — Reason Codes" },
    ],
  },
  {
    title: "Mortgage Temporal Validation",
    dataset: "Fannie Mae Single-Family Loan Performance",
    finding: "positive" as const,
    summary:
      "First-12-month mortgage performance behavior adds strong lift over origination-only attributes on 3.3M loans. Hybrid AUC reaches 0.9364 with calibrated ECE reduced to 0.0346.",
    metrics: [
      { label: "Baseline AUC", value: "0.7666", sentiment: "neutral" as const },
      { label: "Hybrid AUC", value: "0.9364", sentiment: "positive" as const },
      { label: "Lift", value: "+0.1697", sentiment: "positive" as const },
      { label: "ECE (cal.)", value: "0.0346", sentiment: "positive" as const },
    ],
    pdfPath: "/reports/fannie_mae_2018_2019_validation_report.pdf",
    figures: [
      { src: "/figures/fannie_mae_2018_2019_auc.png", alt: "Fannie Mae AUC comparison" },
      { src: "/figures/fannie_mae_2018_2019_calibration.png", alt: "Fannie Mae calibration" },
      { src: "/figures/fannie_mae_2018_2019_feature_importance.png", alt: "Fannie Mae feature importance" },
    ],
  },
  {
    title: "Mortgage Temporal Replication",
    dataset: "Freddie Mac Single-Family Loan-Level Dataset",
    finding: "positive" as const,
    summary:
      "The Fannie Mae mortgage finding replicates on Freddie Mac. First-12-month performance lifts AUC to 0.9422 and calibrated ECE falls to 0.0249.",
    metrics: [
      { label: "Baseline AUC", value: "0.7506", sentiment: "neutral" as const },
      { label: "Hybrid AUC", value: "0.9422", sentiment: "positive" as const },
      { label: "Lift", value: "+0.1916", sentiment: "positive" as const },
      { label: "ECE (cal.)", value: "0.0249", sentiment: "positive" as const },
    ],
    pdfPath: "/reports/freddie_mac_2018_2019_validation_report.pdf",
    figures: [
      { src: "/figures/freddie_mac_2018_2019_auc.png", alt: "Freddie Mac AUC comparison" },
      { src: "/figures/freddie_mac_2018_2019_calibration.png", alt: "Freddie Mac calibration" },
      { src: "/figures/freddie_mac_2018_2019_feature_importance.png", alt: "Freddie Mac feature importance" },
    ],
  },
  {
    title: "Approval & Fair-Lending Analytics",
    dataset: "HMDA 2024 Snapshot National Loan-Level Dataset",
    finding: "explainability" as const,
    summary:
      "HMDA approval probability model for a clean first-lien conventional home-purchase slice. Protected fields are excluded from model features and reported as race, ethnicity, sex, age, and state segments.",
    metrics: [
      { label: "Rows", value: "500k", sentiment: "neutral" as const },
      { label: "AUC", value: "0.8797", sentiment: "positive" as const },
      { label: "ECE (cal.)", value: "0.0026", sentiment: "positive" as const },
      { label: "Segments", value: "5", sentiment: "neutral" as const },
    ],
    pdfPath: "/reports/hmda_2024_approval_report.pdf",
    figures: [
      { src: "/figures/hmda_2024_calibration.png", alt: "HMDA calibration" },
      { src: "/figures/hmda_2024_feature_importance.png", alt: "HMDA feature importance" },
      { src: "/figures/hmda_2024_race_segments.png", alt: "HMDA race segments" },
    ],
  },
];

export default function ReportsPage() {
  const [gallery, setGallery] = useState<{
    figures: Figure[];
    index: number;
  } | null>(null);

  const openGallery = (figures: Figure[], index: number) =>
    setGallery({ figures, index });
  const closeGallery = () => setGallery(null);
  const prevFigure = () =>
    setGallery((g) => g && g.index > 0 ? { ...g, index: g.index - 1 } : g);
  const nextFigure = () =>
    setGallery((g) =>
      g && g.index < g.figures.length - 1 ? { ...g, index: g.index + 1 } : g
    );

  return (
    <PageTransition>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <SectionHeading
          title="Validation Reports"
          subtitle="Download publication-quality PDF reports for each case study. All findings are reproducible from the open-source pipelines."
        />

        <div className="space-y-8">
          {REPORTS.map((r) => (
            <ReportCard
              key={r.dataset}
              {...r}
              onFigureClick={openGallery}
            />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {gallery && (
          <FigureGallery
            figures={gallery.figures}
            currentIndex={gallery.index}
            onClose={closeGallery}
            onPrev={prevFigure}
            onNext={nextFigure}
          />
        )}
      </AnimatePresence>
    </PageTransition>
  );
}
