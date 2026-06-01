import type {
  HomeCreditData,
  UCICreditCardData,
  FicoHelocData,
  MortgageData,
  HMDAData,
  AblationBarEntry,
  MetricCardData,
} from "./types";

export async function loadHomeCreditData(): Promise<HomeCreditData> {
  const res = await fetch("/data/results.json", { cache: "force-cache" });
  if (!res.ok) throw new Error("Failed to load Home Credit data");
  return res.json() as Promise<HomeCreditData>;
}

export async function loadUCIData(): Promise<UCICreditCardData> {
  const res = await fetch("/data/uci_credit_card_results.json", {
    cache: "force-cache",
  });
  if (!res.ok) throw new Error("Failed to load UCI data");
  return res.json() as Promise<UCICreditCardData>;
}

export async function loadFicoData(): Promise<FicoHelocData> {
  const res = await fetch("/data/fico_heloc_results.json", {
    cache: "force-cache",
  });
  if (!res.ok) throw new Error("Failed to load FICO data");
  return res.json() as Promise<FicoHelocData>;
}

export async function loadFannieData(): Promise<MortgageData> {
  const res = await fetch("/data/fannie_mae_2018_2019_results.json", {
    cache: "force-cache",
  });
  if (!res.ok) throw new Error("Failed to load Fannie Mae data");
  return res.json() as Promise<MortgageData>;
}

export async function loadFreddieData(): Promise<MortgageData> {
  const res = await fetch("/data/freddie_mac_2018_2019_results.json", {
    cache: "force-cache",
  });
  if (!res.ok) throw new Error("Failed to load Freddie Mac data");
  return res.json() as Promise<MortgageData>;
}

export async function loadHMDAData(): Promise<HMDAData> {
  const res = await fetch("/data/hmda_2024_approval_results.json", {
    cache: "force-cache",
  });
  if (!res.ok) throw new Error("Failed to load HMDA data");
  return res.json() as Promise<HMDAData>;
}

// ── Derived helpers ────────────────────────────────────────────────────────

export function fmt(n: number, decimals = 4): string {
  return n.toFixed(decimals);
}

export function fmtPct(n: number): string {
  return (n * 100).toFixed(2) + "%";
}

export function fmtPValue(p: number): string {
  if (p < 1e-6) return "< 1×10⁻⁶";
  if (p < 0.001) return p.toExponential(2);
  return p.toFixed(4);
}

export function gini(auc: number): number {
  return 2 * auc - 1;
}

export function homeCreditAblationBars(data: HomeCreditData): AblationBarEntry[] {
  const labelMap: Record<string, string> = {
    static_only: "Static only",
    aggregated_only: "Aggregated only",
    pd_only: "PD only",
    static_plus_pd: "Static + PD",
    aggregated_plus_pd: "Agg + PD",
    static_plus_aggregated: "Static + Agg",
    static_plus_aggregated_plus_pd: "Static + Agg + PD",
  };
  return Object.entries(data.ablations).map(([key, v]) => ({
    name: labelMap[key] ?? key,
    test_auc: Number(v.test_auc.toFixed(4)),
    val_auc: Number(v.validation_auc.toFixed(4)),
  }));
}

export function uciAblationBars(data: UCICreditCardData): AblationBarEntry[] {
  const labelMap: Record<string, string> = {
    application_only: "App only",
    history_raw_only: "History raw",
    history_engineered_only: "History eng.",
    application_plus_history_raw: "App + raw",
    application_plus_history_engineered: "App + eng.",
    application_plus_all_history: "App + all",
  };
  return Object.entries(data.variants).map(([key, v]) => ({
    name: labelMap[key] ?? key,
    test_auc: Number(v.test_auc.toFixed(4)),
    val_auc: Number(v.validation_auc.toFixed(4)),
  }));
}

export function ficoAblationBars(data: FicoHelocData): AblationBarEntry[] {
  const labelMap: Record<string, string> = {
    external_score_only: "Ext. score only",
    all_features_raw_codes: "All features",
    all_features_missing_indicators: "All + missing ind.",
  };
  return Object.entries(data.variants).map(([key, v]) => ({
    name: labelMap[key] ?? key,
    test_auc: Number(v.test_auc.toFixed(4)),
    val_auc: Number(v.validation_auc.toFixed(4)),
  }));
}

export function mortgageAblationBars(data: MortgageData): AblationBarEntry[] {
  const labelMap: Record<string, string> = {
    origination_only: "Origination only",
    origination_plus_first_12mo_performance: "Origination + 12mo",
  };
  return Object.entries(data.variants).map(([key, v]) => ({
    name: labelMap[key] ?? key,
    test_auc: Number(v.test_auc.toFixed(4)),
    val_auc: Number(v.validation_auc.toFixed(4)),
  }));
}

export function homeCreditMetricCards(data: HomeCreditData): MetricCardData[] {
  const diff = data.delong_hybrid_vs_baseline.diff;
  const p = data.delong_hybrid_vs_baseline.p_value;
  return [
    { label: "Baseline AUC", value: fmt(data.baseline.auc), sentiment: "neutral" },
    { label: "Hybrid AUC", value: fmt(data.hybrid.auc), sentiment: "neutral" },
    {
      label: "AUC Lift",
      value: (diff >= 0 ? "+" : "") + fmt(diff),
      sub: "vs baseline",
      sentiment: diff > 0.001 ? "positive" : "negative",
    },
    {
      label: "DeLong p-value",
      value: fmtPValue(p),
      sub: p < 0.05 ? "Significant" : "Not significant",
      sentiment: p < 0.05 ? "positive" : "negative",
    },
    { label: "KS Statistic", value: fmt(data.baseline.ks), sentiment: "neutral" },
  ];
}

export function uciMetricCards(data: UCICreditCardData): MetricCardData[] {
  const diff = data.comparison.delong_challenger_vs_baseline.diff;
  const p = data.comparison.delong_challenger_vs_baseline.p_value;
  return [
    {
      label: "Baseline AUC",
      value: fmt(data.variants.application_only?.metrics.auc ?? 0),
      sentiment: "neutral",
    },
    { label: "Best Model AUC", value: fmt(data.best_model.test_auc), sentiment: "positive" },
    {
      label: "AUC Lift",
      value: "+" + fmt(diff),
      sub: "payment history",
      sentiment: "positive",
    },
    {
      label: "DeLong p-value",
      value: fmtPValue(p),
      sub: p < 0.05 ? "Significant" : "Not significant",
      sentiment: p < 0.05 ? "positive" : "negative",
    },
    {
      label: "ECE (calibrated)",
      value: fmt(data.best_model.ece_calibrated),
      sub: `vs ${fmt(data.best_model.ece_uncalibrated)} uncal.`,
      sentiment: "positive",
    },
  ];
}

export function ficoMetricCards(data: FicoHelocData): MetricCardData[] {
  const diff = data.comparison.delong_challenger_vs_baseline.diff;
  const p = data.comparison.delong_challenger_vs_baseline.p_value;
  const bestVariant = data.variants.all_features_raw_codes;
  return [
    {
      label: "Baseline AUC",
      value: fmt(data.variants.external_score_only?.metrics.auc ?? 0),
      sentiment: "neutral",
    },
    { label: "Best Model AUC", value: fmt(data.best_model.test_auc), sentiment: "positive" },
    {
      label: "AUC Lift",
      value: "+" + fmt(diff),
      sub: "vs ext. score only",
      sentiment: "positive",
    },
    {
      label: "DeLong p-value",
      value: fmtPValue(p),
      sub: p < 0.05 ? "Significant" : "Not significant",
      sentiment: p < 0.05 ? "positive" : "negative",
    },
    {
      label: "KS Statistic",
      value: fmt(bestVariant?.metrics.ks ?? 0),
      sub: "best variant",
      sentiment: "neutral",
    },
  ];
}

export function mortgageMetricCards(data: MortgageData): MetricCardData[] {
  const baseline = data.variants[data.comparison.baseline];
  const challenger = data.variants[data.comparison.challenger];
  const diff = data.comparison.delong_challenger_vs_baseline.diff;
  const p = data.comparison.delong_challenger_vs_baseline.p_value;
  return [
    { label: "Baseline AUC", value: fmt(baseline.test_auc), sentiment: "neutral" },
    { label: "Hybrid AUC", value: fmt(challenger.test_auc), sentiment: "positive" },
    { label: "AUC Lift", value: "+" + fmt(diff), sub: "first 12mo performance", sentiment: "positive" },
    { label: "DeLong p-value", value: fmtPValue(p), sub: "Significant", sentiment: "positive" },
    {
      label: "ECE (calibrated)",
      value: fmt(challenger.ece_calibrated),
      sub: `vs ${fmt(challenger.ece_uncalibrated)} raw`,
      sentiment: "positive",
    },
  ];
}

export function hmdaMetricCards(data: HMDAData): MetricCardData[] {
  return [
    { label: "Rows", value: data.n_rows.toLocaleString(), sentiment: "neutral" },
    { label: "Approval Rate", value: fmtPct(data.approval_rate), sentiment: "neutral" },
    { label: "Test AUC", value: fmt(data.model.test_auc), sentiment: "positive" },
    {
      label: "ECE (calibrated)",
      value: fmt(data.model.ece_calibrated),
      sub: `vs ${fmt(data.model.ece_uncalibrated)} raw`,
      sentiment: "positive",
    },
    { label: "Segments", value: Object.keys(data.segments).length.toString(), sub: "fair-lending views", sentiment: "neutral" },
  ];
}
