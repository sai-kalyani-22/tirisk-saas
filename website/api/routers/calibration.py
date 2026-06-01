import hashlib
import logging

from fastapi import APIRouter, File, Request, UploadFile, HTTPException
from api.db.client import insert_audit_event, insert_row, safe_filename
from api.models.schemas import CalibrationResponse
from api.utils.csv_parser import parse_and_validate
from api.utils.rate_limit import RateLimit, enforce_rate_limit
from api.utils.request_context import request_context
from api.services.calibration_service import run_calibration

router = APIRouter()
logger = logging.getLogger(__name__)

MAX_FILE_SIZE = 50 * 1024 * 1024  # 50 MB
ALLOWED_EXTENSIONS = {".csv"}
UPLOAD_RATE_LIMIT = RateLimit(max_requests=10, window_seconds=60)


@router.post("/calibrate", response_model=CalibrationResponse)
async def calibrate(request: Request, file: UploadFile = File(...)) -> CalibrationResponse:
    enforce_rate_limit(request, UPLOAD_RATE_LIMIT, key_prefix="calibrate")

    filename = file.filename or ""
    if not any(filename.lower().endswith(ext) for ext in ALLOWED_EXTENSIONS):
        raise HTTPException(
            status_code=415,
            detail="Unsupported file type. Upload a CSV file with y_true and y_prob or y_score columns.",
        )

    raw = await file.read()
    if not raw:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    if len(raw) > MAX_FILE_SIZE:
        raise HTTPException(status_code=413, detail="File exceeds 50 MB limit.")

    parsed = parse_and_validate(raw)
    result = run_calibration(parsed.y_true, parsed.y_prob, parsed.segments)
    result["data_readiness"] = parsed.readiness
    result["input_sha256"] = hashlib.sha256(raw).hexdigest()
    ctx = request_context(request)
    try:
        row = insert_row(
            "demo_runs",
            {
                "session_id": request.headers.get("x-session-id"),
                "file_name": safe_filename(filename),
                "file_size_bytes": len(raw),
                "row_count": result["n_rows"],
                "positive_rate": result["positive_rate"],
                "auc": result["auc"],
                "ks": result["ks"],
                "gini": result["gini"],
                "brier_uncal": result["brier_uncal"],
                "brier_cal": result["brier_cal"],
                "ece_uncal": result["ece_uncal"],
                "ece_cal": result["ece_cal"],
                "status": "completed",
                "warnings": [],
                "error_code": None,
            },
        )
        insert_audit_event(
            event_type="calibration.completed",
            status="stored" if row else "accepted_no_database",
            request_id=ctx["request_id"],
            ip_hash=ctx["ip_hash"],
            user_agent=ctx["user_agent"],
            metadata={
                "file_size_bytes": len(raw),
                "row_count": result["n_rows"],
                "stored": bool(row),
            },
        )
    except Exception:
        logger.exception("Could not store calibration metadata.")
    return CalibrationResponse(**result)


@router.get("/health")
async def health() -> dict:
    return {"status": "ok", "version": "1.0.0"}
