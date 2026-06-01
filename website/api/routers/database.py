from fastapi import APIRouter, HTTPException

from api.db.client import database_status, insert_row, table_counts

router = APIRouter()

TRACKING_TABLES = [
    "leads",
    "demo_runs",
    "subscription_interest",
    "report_downloads",
    "audit_events",
]


@router.get("/database/health")
async def database_health() -> dict:
    status = database_status()
    if status["ok"]:
        status["table_counts"] = table_counts(TRACKING_TABLES)
    return status


@router.post("/database/smoke-demo-run")
async def smoke_demo_run() -> dict:
    status = database_status()
    if not status["ok"]:
        raise HTTPException(status_code=503, detail=status)

    row = insert_row(
        "demo_runs",
        {
            "session_id": "local-smoke-test",
            "file_name": "smoke_test.csv",
            "file_size_bytes": 123,
            "row_count": 10,
            "positive_rate": 0.2,
            "auc": 0.75,
            "ks": 0.3,
            "gini": 0.5,
            "brier_uncal": 0.18,
            "brier_cal": 0.16,
            "ece_uncal": 0.05,
            "ece_cal": 0.02,
            "status": "smoke_test",
            "warnings": [],
            "error_code": None,
        },
    )
    return {"success": True, "id": str(row["id"]) if row else None}
