import io
from dataclasses import dataclass

import numpy as np
import pandas as pd
from fastapi import HTTPException


MIN_ROWS = 100
MAX_ROWS = 250_000
TARGET_COLUMN = "y_true"
SCORE_COLUMNS = ("y_prob", "y_score")
SEGMENT_COLUMN = "segment"
MAX_SEGMENTS = 50


@dataclass
class ParsedData:
    """Validated upload: labels, scores, optional segments, and a readiness summary.

    Identifying columns (e.g. record_id, customer_id) and free-text date columns are
    intentionally ignored — only y_true, the score column, and an optional low-cardinality
    `segment` column are used. Raw rows are never persisted by callers.
    """

    y_true: np.ndarray
    y_prob: np.ndarray
    segments: np.ndarray | None
    readiness: dict


def parse_and_validate(raw: bytes) -> ParsedData:
    """Parse CSV bytes and return validated labels, scores, segments, and readiness."""
    try:
        df = pd.read_csv(io.BytesIO(raw))
    except UnicodeDecodeError as exc:
        raise HTTPException(
            status_code=422,
            detail="Could not read CSV encoding. Please upload a UTF-8 encoded CSV file.",
        ) from exc
    except pd.errors.EmptyDataError as exc:
        raise HTTPException(status_code=400, detail="Uploaded CSV is empty.") from exc
    except pd.errors.ParserError as exc:
        raise HTTPException(
            status_code=422,
            detail=f"Could not parse CSV. Check delimiters, quotes, and row lengths. Parser error: {exc}",
        ) from exc
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"Could not parse CSV: {exc}") from exc

    _validate_non_empty(df)
    df = _normalize_columns(df)

    score_col = _score_column(df)
    _validate_required_columns(df, score_col)
    _validate_row_count(df)
    _validate_missing_values(df, score_col)

    y_true, y_prob = _coerce_columns(df, score_col)
    _validate_target(y_true)
    _validate_scores(y_prob)
    _validate_class_balance(y_true)

    segments, seg_warnings = _extract_segments(df)
    readiness = _build_readiness(y_true, y_prob, segments, seg_warnings)

    return ParsedData(y_true=y_true, y_prob=y_prob, segments=segments, readiness=readiness)


def _extract_segments(df: pd.DataFrame) -> tuple[np.ndarray | None, list[str]]:
    """Return an aligned segment-label array, or None if absent/unusable for an audit."""
    warnings: list[str] = []
    if SEGMENT_COLUMN not in df.columns:
        return None, warnings

    seg = df[SEGMENT_COLUMN].astype("string").fillna("unknown").str.strip()
    seg = seg.replace("", "unknown")
    values = seg.to_numpy(dtype=object)
    distinct = sorted(set(values.tolist()))

    if len(distinct) > MAX_SEGMENTS:
        warnings.append(
            f"Segment column has {len(distinct)} distinct values (max {MAX_SEGMENTS} for an audit); "
            "segment audit skipped. Use a low-cardinality grouping (e.g. risk tier, product, region)."
        )
        return None, warnings

    if len(distinct) < 2:
        warnings.append("Segment column has only one distinct value; segment audit skipped.")
        return None, warnings

    return values, warnings


def _build_readiness(
    y_true: np.ndarray,
    y_prob: np.ndarray,
    segments: np.ndarray | None,
    seg_warnings: list[str],
) -> dict:
    """Produce a data-quality summary surfaced to the user before they trust the metrics."""
    y_int = y_true.astype(int)
    positives = int(y_int.sum())
    negatives = int(len(y_int) - positives)
    positive_rate = float(y_int.mean())

    warnings = list(seg_warnings)
    if positive_rate < 0.01 or positive_rate > 0.99:
        warnings.append(
            f"Class balance is extreme (positive rate {positive_rate:.2%}); metrics may be unstable."
        )

    n_unique_scores = int(np.unique(y_prob).size)
    if n_unique_scores < 10:
        warnings.append(
            f"Only {n_unique_scores} distinct score values found; scores may be discretized or low-resolution."
        )

    return {
        "n_rows": int(len(y_true)),
        "n_positives": positives,
        "n_negatives": negatives,
        "positive_rate": positive_rate,
        "score_min": float(np.min(y_prob)),
        "score_max": float(np.max(y_prob)),
        "score_mean": float(np.mean(y_prob)),
        "n_unique_scores": n_unique_scores,
        "has_segment": segments is not None,
        "n_segments": int(len(set(segments.tolist()))) if segments is not None else 0,
        "warnings": warnings,
    }


def _validate_non_empty(df: pd.DataFrame) -> None:
    if df.empty:
        raise HTTPException(status_code=400, detail="Uploaded CSV has no rows.")

    if df.shape[1] == 0:
        raise HTTPException(status_code=400, detail="Uploaded CSV has no columns.")


def _validate_row_count(df: pd.DataFrame) -> None:
    if len(df) < MIN_ROWS:
        raise HTTPException(
            status_code=400,
            detail=f"Minimum {MIN_ROWS:,} rows required for a stable calibration check. Found {len(df):,}.",
        )

    if len(df) > MAX_ROWS:
        raise HTTPException(
            status_code=413,
            detail=f"Maximum {MAX_ROWS:,} rows allowed for the free checker. Found {len(df):,}.",
        )


def _normalize_columns(df: pd.DataFrame) -> pd.DataFrame:
    normalized = [str(col).strip() for col in df.columns]
    lower_names = [col.lower() for col in normalized]
    duplicates = sorted({name for name in lower_names if lower_names.count(name) > 1})
    if duplicates:
        raise HTTPException(
            status_code=422,
            detail=f"Duplicate column names found after normalization: {', '.join(duplicates)}.",
        )

    df = df.copy()
    df.columns = lower_names
    return df


def _score_column(df: pd.DataFrame) -> str:
    present = [col for col in SCORE_COLUMNS if col in df.columns]
    if not present:
        raise HTTPException(
            status_code=422,
            detail="CSV must contain y_true and one score column named y_prob or y_score.",
        )
    return present[0]


def _validate_required_columns(df: pd.DataFrame, score_col: str) -> None:
    missing = [col for col in (TARGET_COLUMN, score_col) if col not in df.columns]
    if missing:
        raise HTTPException(
            status_code=422,
            detail=f"Missing required column(s): {', '.join(missing)}.",
        )


def _validate_missing_values(df: pd.DataFrame, score_col: str) -> None:
    required = [TARGET_COLUMN, score_col]
    missing_counts = df[required].isna().sum()
    bad = {col: int(count) for col, count in missing_counts.items() if count > 0}
    if bad:
        parts = [f"{col} has {count:,} missing value(s)" for col, count in bad.items()]
        raise HTTPException(
            status_code=422,
            detail="Required columns cannot contain missing values: " + "; ".join(parts) + ".",
        )


def _coerce_columns(df: pd.DataFrame, score_col: str) -> tuple[np.ndarray, np.ndarray]:
    try:
        y_true = pd.to_numeric(df[TARGET_COLUMN], errors="raise").to_numpy()
    except Exception as exc:
        raise HTTPException(
            status_code=422,
            detail="y_true must be numeric and contain only 0 and 1 values.",
        ) from exc

    try:
        y_prob = pd.to_numeric(df[score_col], errors="raise").to_numpy(dtype=float)
    except Exception as exc:
        raise HTTPException(
            status_code=422,
            detail=f"{score_col} must be numeric probabilities between 0.0 and 1.0.",
        ) from exc

    return y_true, y_prob


def _validate_target(y_true: np.ndarray) -> None:
    if not np.isfinite(y_true).all():
        raise HTTPException(status_code=422, detail="y_true contains non-finite values.")

    if not np.all(np.equal(y_true, np.round(y_true))):
        raise HTTPException(status_code=422, detail="y_true must contain only integer 0/1 labels.")

    y_int = y_true.astype(int)
    unique = set(y_int.tolist())
    if not unique.issubset({0, 1}):
        raise HTTPException(status_code=422, detail="y_true must contain only 0 and 1 values.")


def _validate_scores(y_prob: np.ndarray) -> None:
    if not np.isfinite(y_prob).all():
        raise HTTPException(status_code=422, detail="Score column contains NaN, infinity, or non-finite values.")

    min_score = float(y_prob.min())
    max_score = float(y_prob.max())
    if min_score < 0.0 or max_score > 1.0:
        raise HTTPException(
            status_code=422,
            detail=f"Score values must be probabilities between 0.0 and 1.0. Found range {min_score:.6g} to {max_score:.6g}.",
        )


def _validate_class_balance(y_true: np.ndarray) -> None:
    y_int = y_true.astype(int)
    positives = int(y_int.sum())
    negatives = int(len(y_int) - positives)

    if positives == 0 or negatives == 0:
        raise HTTPException(
            status_code=422,
            detail="y_true must include both classes: at least one 0 and one 1.",
        )

    if positives < 10 or negatives < 10:
        raise HTTPException(
            status_code=400,
            detail=f"Need at least 10 positive and 10 negative rows for reliable metrics. Found positives={positives:,}, negatives={negatives:,}.",
        )
