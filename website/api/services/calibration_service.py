import sys
import os
import numpy as np
from sklearn.metrics import (
    roc_auc_score,
    precision_score,
    recall_score,
    f1_score,
)

# Allow importing from the main TiRisk src/ directory
_REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
if _REPO_ROOT not in sys.path:
    sys.path.insert(0, _REPO_ROOT)

try:
    from src.calibration import (
        expected_calibration_error,
        brier_score,
        fit_calibrator,
        reliability_curve,
    )
    from src.evaluation import bootstrap_auc_ci, ks_statistic
    _USE_SRC = True
except ImportError:
    _USE_SRC = False


# ── Fallback implementations (used if src/ not importable) ──────────────────

def _ece_fallback(y_true: np.ndarray, y_prob: np.ndarray, n_bins: int = 15) -> float:
    bins = np.linspace(0, 1, n_bins + 1)
    ece = 0.0
    n = len(y_true)
    for lo, hi in zip(bins[:-1], bins[1:]):
        mask = (y_prob >= lo) & (y_prob < hi)
        if mask.sum() == 0:
            continue
        acc = y_true[mask].mean()
        conf = y_prob[mask].mean()
        ece += mask.sum() / n * abs(acc - conf)
    return float(ece)


def _brier_fallback(y_true: np.ndarray, y_prob: np.ndarray) -> float:
    return float(np.mean((y_prob - y_true) ** 2))


def _ks_fallback(y_true: np.ndarray, y_prob: np.ndarray) -> float:
    pos = np.sort(y_prob[y_true == 1])
    neg = np.sort(y_prob[y_true == 0])
    thresholds = np.unique(y_prob)
    ks = 0.0
    for t in thresholds:
        tpr = (pos >= t).mean()
        fpr = (neg >= t).mean()
        ks = max(ks, abs(tpr - fpr))
    return float(ks)


def _bootstrap_auc_fallback(
    y_true: np.ndarray, y_prob: np.ndarray, n_iter: int = 200, alpha: float = 0.05
) -> tuple[float, float]:
    rng = np.random.default_rng(42)
    aucs = []
    n = len(y_true)
    for _ in range(n_iter):
        idx = rng.integers(0, n, size=n)
        if y_true[idx].sum() < 2 or (y_true[idx] == 0).sum() < 2:
            continue
        aucs.append(roc_auc_score(y_true[idx], y_prob[idx]))
    aucs_arr = np.array(aucs)
    lo = float(np.percentile(aucs_arr, 100 * alpha / 2))
    hi = float(np.percentile(aucs_arr, 100 * (1 - alpha / 2)))
    return lo, hi


def _reliability_fallback(
    y_true: np.ndarray, y_prob: np.ndarray, n_bins: int = 15
) -> tuple[list[float], list[float | None], list[float | None]]:
    bins = np.linspace(0, 1, n_bins + 1)
    centres, obs, pred = [], [], []
    for lo, hi in zip(bins[:-1], bins[1:]):
        centres.append(float((lo + hi) / 2))
        mask = (y_prob >= lo) & (y_prob < hi)
        if mask.sum() == 0:
            obs.append(None)
            pred.append(None)
        else:
            obs.append(float(y_true[mask].mean()))
            pred.append(float(y_prob[mask].mean()))
    return centres, obs, pred


# ── Segment audit ─────────────────────────────────────────────────────────────

# Bump when the metric definitions or calibration methodology change; stamped on
# every result and report so analyses are reproducible/comparable over time.
METHODOLOGY_VERSION = "1.0.0"

# A per-segment AUC needs enough rows and both classes present to be meaningful.
MIN_SEGMENT_ROWS_FOR_AUC = 30


def segment_audit(y_true: np.ndarray, y_prob: np.ndarray, segments: np.ndarray) -> list[dict]:
    """Per-segment N, positive rate, mean predicted score, and AUC (when computable)."""
    audits: list[dict] = []
    for seg in sorted(set(segments.tolist())):
        mask = segments == seg
        n = int(mask.sum())
        yt = y_true[mask].astype(int)
        yp = y_prob[mask]
        positives = int(yt.sum())

        if n >= MIN_SEGMENT_ROWS_FOR_AUC and 0 < positives < n:
            seg_auc: float | None = float(roc_auc_score(yt, yp))
        else:
            seg_auc = None

        audits.append({
            "segment": str(seg),
            "n": n,
            "positive_rate": float(yt.mean()) if n else 0.0,
            "mean_predicted": float(yp.mean()) if n else 0.0,
            "auc": seg_auc,
        })

    audits.sort(key=lambda d: d["n"], reverse=True)
    return audits


# ── Public service function ──────────────────────────────────────────────────

def run_calibration(
    y_true: np.ndarray, y_prob: np.ndarray, segments: np.ndarray | None = None
) -> dict:  # type: ignore[return]
    auc = float(roc_auc_score(y_true, y_prob))

    # AUC confidence interval
    if _USE_SRC:
        _, lo, hi = bootstrap_auc_ci(y_true, y_prob, n_iter=200)
    else:
        lo, hi = _bootstrap_auc_fallback(y_true, y_prob)

    # KS
    if _USE_SRC:
        ks = float(ks_statistic(y_true, y_prob))
    else:
        ks = _ks_fallback(y_true, y_prob)

    # Calibration (uncal)
    if _USE_SRC:
        ece_uncal = float(expected_calibration_error(y_true, y_prob))
        brier_uncal = float(brier_score(y_true, y_prob))
        cal_result = fit_calibrator(y_true, y_prob)
        calibrated_probs = cal_result.calibrator.transform(y_prob)
        ece_cal = float(expected_calibration_error(y_true, calibrated_probs))
        brier_cal = float(brier_score(y_true, calibrated_probs))
        rel_centres, rel_obs, rel_pred = reliability_curve(y_true, calibrated_probs)
    else:
        ece_uncal = _ece_fallback(y_true, y_prob)
        brier_uncal = _brier_fallback(y_true, y_prob)
        from sklearn.isotonic import IsotonicRegression
        cal = IsotonicRegression(out_of_bounds="clip").fit(y_prob, y_true)
        calibrated_probs = cal.transform(y_prob)
        ece_cal = _ece_fallback(y_true, calibrated_probs)
        brier_cal = _brier_fallback(y_true, calibrated_probs)
        rel_centres, rel_obs, rel_pred = _reliability_fallback(y_true, calibrated_probs)

    # Threshold table
    threshold_table = []
    for t in [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]:
        preds = (y_prob >= t).astype(int)
        if preds.sum() == 0:
            threshold_table.append({"threshold": t, "precision": 0.0, "recall": 0.0, "f1": 0.0})
            continue
        threshold_table.append({
            "threshold": t,
            "precision": float(precision_score(y_true, preds, zero_division=0)),
            "recall": float(recall_score(y_true, preds, zero_division=0)),
            "f1": float(f1_score(y_true, preds, zero_division=0)),
        })

    return {
        "auc": auc,
        "auc_ci_lo": lo,
        "auc_ci_hi": hi,
        "ks": ks,
        "gini": 2 * auc - 1,
        "brier_uncal": brier_uncal,
        "brier_cal": brier_cal,
        "ece_uncal": ece_uncal,
        "ece_cal": ece_cal,
        "reliability_curve": {
            "bin_centres": rel_centres,
            "obs_freq": rel_obs,
            "pred_freq": rel_pred,
        },
        "threshold_table": threshold_table,
        "n_rows": int(len(y_true)),
        "n_positives": int(y_true.sum()),
        "positive_rate": float(y_true.mean()),
        "methodology_version": METHODOLOGY_VERSION,
        "segment_audit": segment_audit(y_true, y_prob, segments) if segments is not None else None,
    }
