// ── Shared primitives ────────────────────────────────────────────────────────

export interface FeatureImportanceEntry {
  feature: string;
  importance: number;
}

export interface MetricSet {
  auc: number;
  auc_ci_lo: number;
  auc_ci_hi: number;
  f1: number;
  precision: number;
  recall: number;
  specificity: number;
  gmean: number;
  ks: number;
  threshold: number;
}

// ── Home Credit ───────────────────────────────────────────────────────────────

export interface AblationVariant {
  name: string;
  n_features: number;
  validation_auc: number;
  test_auc: number;
  top_features: FeatureImportanceEntry[];
}

export interface CoverageClass {
  coverage_class: number;
  has_cc: boolean;
  has_pos: boolean;
  has_inst: boolean;
  n: number;
  n_default: number;
  auc_baseline: number;
  auc_hybrid: number;
  lift: number;
  delong_p: number;
}

export interface DeLongResult {
  auc_a: number;
  auc_b: number;
  diff: number;
  z: number;
  p_value: number;
}

export interface HomeCreditData {
  baseline: MetricSet & { threshold: number };
  hybrid: MetricSet & { threshold: number };
  delong_hybrid_vs_baseline: DeLongResult;
  pd_calibration: { ece_uncalibrated: number; ece_calibrated: number };
  pd_only: {
    raw_oof_auc: number;
    raw_test_auc: number;
    calibrated_test_auc: number;
  };
  validation: {
    size: number;
    baseline_auc: number;
    hybrid_auc: number;
  };
  ablations: Record<string, AblationVariant>;
  feature_importance: {
    baseline_top: FeatureImportanceEntry[];
    hybrid_top: FeatureImportanceEntry[];
    pd_tsc_importance: number;
  };
  coverage_stratified: CoverageClass[];
}

// ── UCI Credit Card ───────────────────────────────────────────────────────────

export interface UCIVariant {
  name: string;
  n_features: number;
  validation_auc: number;
  test_auc: number;
  threshold: number;
  metrics: MetricSet;
  top_features: FeatureImportanceEntry[];
}

export interface UCICreditCardData {
  dataset: string;
  n_rows: number;
  default_rate: number;
  splits: { train: number; validation: number; test: number };
  variants: Record<string, UCIVariant>;
  comparison: {
    baseline: string;
    challenger: string;
    delong_challenger_vs_baseline: DeLongResult;
  };
  best_model: {
    name: string;
    test_auc: number;
    ece_uncalibrated: number;
    ece_calibrated: number;
    brier_uncalibrated: number;
    brier_calibrated: number;
    top_features: FeatureImportanceEntry[];
  };
}

// ── FICO HELOC ────────────────────────────────────────────────────────────────

export interface FicoVariant {
  name: string;
  n_features: number;
  validation_auc: number;
  test_auc: number;
  threshold: number;
  metrics: MetricSet;
  top_features: FeatureImportanceEntry[];
}

export interface ReasonCode {
  reason: string;
  count: number;
}

export interface ReasonEntry {
  feature: string;
  reason: string;
}

export interface HighRiskExample {
  row_position: number;
  actual_bad: number;
  predicted_bad_probability: number;
  reasons: ReasonEntry[];
}

export interface FicoHelocData {
  dataset: string;
  n_rows: number;
  bad_rate: number;
  splits: { train: number; validation: number; test: number };
  variants: Record<string, FicoVariant>;
  comparison: {
    baseline: string;
    challenger: string;
    delong_challenger_vs_baseline: DeLongResult;
  };
  best_model: {
    name: string;
    test_auc: number;
    ece_uncalibrated: number;
    ece_calibrated: number;
    brier_uncalibrated: number;
    brier_calibrated: number;
    top_features: FeatureImportanceEntry[];
  };
  reason_codes: {
    top_reasons: ReasonCode[];
    high_risk_examples: HighRiskExample[];
  };
}

export interface MortgageVariant {
  name: string;
  n_features: number;
  validation_auc: number;
  test_auc: number;
  test_auc_calibrated: number;
  threshold: number;
  ece_uncalibrated: number;
  ece_calibrated: number;
  brier_uncalibrated: number;
  brier_calibrated: number;
  metrics: MetricSet;
  top_features: FeatureImportanceEntry[];
}

export interface MortgageData {
  dataset: string;
  n_rows: number;
  positive_rate: number;
  split_counts: { train: number; validation: number; test: number };
  target_component_rates: Record<string, number>;
  variants: Record<string, MortgageVariant>;
  comparison: {
    baseline: string;
    challenger: string;
    delong_challenger_vs_baseline: DeLongResult;
  };
}

export interface HMDAModelData {
  name: string;
  n_features: number;
  validation_auc: number;
  test_auc: number;
  test_auc_calibrated: number;
  threshold: number;
  ece_uncalibrated: number;
  ece_calibrated: number;
  brier_uncalibrated: number;
  brier_calibrated: number;
  metrics: MetricSet;
  top_features: FeatureImportanceEntry[];
  excluded_from_model_but_reported_as_segments: string[];
}

export interface HMDAData {
  dataset: string;
  n_rows: number;
  approval_rate: number;
  splits: { fit: number; validation: number; test: number };
  model: HMDAModelData;
  segments: Record<string, Array<Record<string, string | number>>>;
}

// ── Demo chart helpers ────────────────────────────────────────────────────────

export interface AblationBarEntry {
  name: string;
  test_auc: number;
  val_auc: number;
}

export type MetricSentiment = "positive" | "negative" | "neutral";

export interface MetricCardData {
  label: string;
  value: string;
  sub?: string;
  sentiment: MetricSentiment;
}

// ── Calibration API ──────────────────────────────────────────────────────────

export interface ReliabilityCurve {
  bin_centres: number[];
  obs_freq: (number | null)[];
  pred_freq: (number | null)[];
}

export interface ThresholdRow {
  threshold: number;
  precision: number;
  recall: number;
  f1: number;
}

export interface SegmentMetric {
  segment: string;
  n: number;
  positive_rate: number;
  mean_predicted: number;
  auc: number | null;
}

export interface DataReadiness {
  n_rows: number;
  n_positives: number;
  n_negatives: number;
  positive_rate: number;
  score_min: number;
  score_max: number;
  score_mean: number;
  n_unique_scores: number;
  has_segment: boolean;
  n_segments: number;
  warnings: string[];
}

export interface CalibrationApiResponse {
  auc: number;
  auc_ci_lo: number;
  auc_ci_hi: number;
  ks: number;
  gini: number;
  brier_uncal: number;
  brier_cal: number;
  ece_uncal: number;
  ece_cal: number;
  reliability_curve: ReliabilityCurve;
  threshold_table: ThresholdRow[];
  n_rows: number;
  n_positives: number;
  positive_rate: number;
  methodology_version: string;
  input_sha256: string;
  data_readiness: DataReadiness;
  segment_audit?: SegmentMetric[] | null;
}
