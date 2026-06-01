from fastapi import APIRouter, HTTPException, Request

from api.db.client import insert_audit_event, insert_row
from api.models.schemas import (
    AuditEventRequest,
    LeadRequest,
    ReportDownloadRequest,
    StoredRecordResponse,
    SubscriptionInterestRequest,
)
from api.utils.request_context import request_context

router = APIRouter()


def store(table: str, payload: dict, request: Request, event_type: str) -> StoredRecordResponse:
    ctx = request_context(request)
    try:
        row = insert_row(table, payload)
        insert_audit_event(
            event_type=event_type,
            status="stored" if row else "accepted_no_database",
            request_id=ctx["request_id"],
            ip_hash=ctx["ip_hash"],
            user_agent=ctx["user_agent"],
            metadata={"table": table},
        )
        return StoredRecordResponse(
            success=True,
            stored=bool(row),
            id=str(row["id"]) if row else None,
            message="Stored." if row else "Accepted. Database is not configured in this environment.",
        )
    except Exception as exc:
        insert_audit_event(
            event_type=event_type,
            status="store_failed",
            request_id=ctx["request_id"],
            ip_hash=ctx["ip_hash"],
            user_agent=ctx["user_agent"],
            metadata={"error": type(exc).__name__},
        )
        raise HTTPException(status_code=500, detail="Could not store request.") from exc


@router.post("/leads", response_model=StoredRecordResponse)
async def create_lead(payload: LeadRequest, request: Request) -> StoredRecordResponse:
    return store("leads", payload.model_dump(), request, "lead.created")


@router.post("/subscription-interest", response_model=StoredRecordResponse)
async def create_subscription_interest(
    payload: SubscriptionInterestRequest, request: Request
) -> StoredRecordResponse:
    return store("subscription_interest", payload.model_dump(), request, "subscription_interest.created")


@router.post("/report-downloads", response_model=StoredRecordResponse)
async def create_report_download(
    payload: ReportDownloadRequest, request: Request
) -> StoredRecordResponse:
    return store("report_downloads", payload.model_dump(), request, "report_download.created")


@router.post("/events", response_model=StoredRecordResponse)
async def create_audit_event(payload: AuditEventRequest, request: Request) -> StoredRecordResponse:
    ctx = request_context(request)
    row = insert_row(
        "audit_events",
        {
            "event_type": payload.event_type,
            "status": payload.status,
            "request_id": ctx["request_id"],
            "ip_hash": ctx["ip_hash"],
            "user_agent": ctx["user_agent"],
            "metadata": payload.metadata,
        },
    )
    return StoredRecordResponse(success=True, stored=bool(row), id=str(row["id"]) if row else None)
