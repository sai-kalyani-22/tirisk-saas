import PageTransition from "@/components/ui/PageTransition";
import SectionHeading from "@/components/ui/SectionHeading";
import ServiceCard from "@/components/services/ServiceCard";
import PricingTiers from "@/components/services/PricingTiers";

const SERVICES = [
  { title: "Model Validation",           accentColor: "text-accent-violet",  lottieFile: "validation-check.json", subtitle: "Rigorous statistical testing to determine whether your credit-risk model adds genuine predictive value.",        bullets: ["DeLong two-sided significance test","Bootstrap AUC confidence intervals (n=1000)","KS statistic","Systematic ablation studies","Coverage-stratified segment analysis","Baseline vs. challenger comparison"] },
  { title: "Calibration & Audit Report", accentColor: "text-accent-cyan",    lottieFile: "audit-report.json",     subtitle: "Calibration analysis and PDF reports to support internal audit, model-risk governance, and regulatory review.",    bullets: ["Expected Calibration Error (ECE) pre/post","Brier score before and after calibration","Isotonic re-calibration","Reliability curve plots","PDF + Markdown report output","Executive summary and metric tables"] },
  { title: "Explainability",             accentColor: "text-accent-emerald", lottieFile: "explainability.json",   subtitle: "Feature importance and adverse-action reason-code explanations to support fair-lending and adverse-action review.",            bullets: ["SHAP feature importance (global + local)","Adverse-action reason-code generation","Per-applicant risk score explanation","Top-N reason code themes","Reason-code output to support adverse-action review","High-risk applicant example reports"] },
];

export default function ServicesPage() {
  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <SectionHeading title="Validation Services" subtitle="Three core service tracks, each backed by validated methodology and real case studies." />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SERVICES.map(s => <ServiceCard key={s.title} {...s} />)}
        </div>
        <PricingTiers />
      </div>
    </PageTransition>
  );
}
