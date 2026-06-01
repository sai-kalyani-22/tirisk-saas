$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$frontendDir = Split-Path -Parent $scriptDir
$websiteDir = Split-Path -Parent $frontendDir
$src = Split-Path -Parent $websiteDir
$dst = Join-Path $frontendDir "public"

$dataDir = Join-Path $dst "data"
$reportsDir = Join-Path $dst "reports"
$figuresDir = Join-Path $dst "figures"

New-Item -ItemType Directory -Force -Path $dataDir, $reportsDir, $figuresDir | Out-Null

# JSON results
Copy-Item "$src\results\results.json" "$dataDir\results.json" -Force
Copy-Item "$src\results\uci_credit_card_results.json" "$dataDir\uci_credit_card_results.json" -Force
Copy-Item "$src\results\fico_heloc_results.json" "$dataDir\fico_heloc_results.json" -Force

# PDFs
Copy-Item "$src\reports\home_credit_validation_report.pdf" "$reportsDir\home_credit_validation_report.pdf" -Force
Copy-Item "$src\reports\uci_credit_card_validation_report.pdf" "$reportsDir\uci_credit_card_validation_report.pdf" -Force
Copy-Item "$src\reports\fico_heloc_validation_report.pdf" "$reportsDir\fico_heloc_validation_report.pdf" -Force

# Figures
$figs = @(
  "home_credit_ablation_auc.png",
  "home_credit_coverage_lift.png",
  "home_credit_hybrid_feature_importance.png",
  "uci_credit_card_ablation_auc.png",
  "uci_credit_card_calibration.png",
  "uci_credit_card_feature_importance.png",
  "fico_heloc_feature_importance.png",
  "fico_heloc_reason_codes.png",
  "fico_heloc_variant_auc.png"
)
foreach ($f in $figs) {
  Copy-Item "$src\reports\figures\$f" "$figuresDir\$f" -Force
}

Write-Host "Assets copied successfully."
