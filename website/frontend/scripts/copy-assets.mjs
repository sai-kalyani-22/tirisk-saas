import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const frontendDir = resolve(scriptDir, "..");
const repoRoot = resolve(frontendDir, "..", "..");
const publicDir = join(frontendDir, "public");

const dataDir = join(publicDir, "data");
const reportsDir = join(publicDir, "reports");
const figuresDir = join(publicDir, "figures");

mkdirSync(dataDir, { recursive: true });
mkdirSync(reportsDir, { recursive: true });
mkdirSync(figuresDir, { recursive: true });

function copyIfExists(from, to) {
  if (!existsSync(from)) {
    console.warn(`[copy-assets] missing optional asset: ${from}`);
    return;
  }
  copyFileSync(from, to);
}

[
  ["results/results.json", "data/results.json"],
  ["results/uci_credit_card_results.json", "data/uci_credit_card_results.json"],
  ["results/fico_heloc_results.json", "data/fico_heloc_results.json"],
  ["results/fannie_mae_2018_2019_full_calibrated_results.json", "data/fannie_mae_2018_2019_results.json"],
  ["results/freddie_mac_2018_2019_full_results.json", "data/freddie_mac_2018_2019_results.json"],
  ["results/hmda_2024_approval_results.json", "data/hmda_2024_approval_results.json"],
].forEach(([src, dst]) => copyIfExists(join(repoRoot, src), join(publicDir, dst)));

[
  "home_credit_validation_report.pdf",
  "uci_credit_card_validation_report.pdf",
  "fico_heloc_validation_report.pdf",
  "fannie_mae_2018_2019_validation_report.pdf",
  "freddie_mac_2018_2019_validation_report.pdf",
  "hmda_2024_approval_report.pdf",
].forEach((file) => copyIfExists(join(repoRoot, "reports", file), join(reportsDir, file)));

[
  "home_credit_ablation_auc.png",
  "home_credit_coverage_lift.png",
  "home_credit_hybrid_feature_importance.png",
  "uci_credit_card_ablation_auc.png",
  "uci_credit_card_calibration.png",
  "uci_credit_card_feature_importance.png",
  "fico_heloc_feature_importance.png",
  "fico_heloc_reason_codes.png",
  "fico_heloc_variant_auc.png",
  "fannie_mae_2018_2019_auc.png",
  "fannie_mae_2018_2019_calibration.png",
  "fannie_mae_2018_2019_feature_importance.png",
  "freddie_mac_2018_2019_auc.png",
  "freddie_mac_2018_2019_calibration.png",
  "freddie_mac_2018_2019_feature_importance.png",
  "hmda_2024_calibration.png",
  "hmda_2024_ethnicity_segments.png",
  "hmda_2024_feature_importance.png",
  "hmda_2024_race_segments.png",
  "hmda_2024_sex_segments.png",
].forEach((file) => copyIfExists(join(repoRoot, "reports", "figures", file), join(figuresDir, file)));

console.log("[copy-assets] assets copied");
