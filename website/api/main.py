import os
import sys

_API_DIR = os.path.dirname(__file__)
_WEBSITE_ROOT = os.path.abspath(os.path.join(_API_DIR, ".."))
_REPO_ROOT = os.path.abspath(os.path.join(_API_DIR, "..", ".."))
for path in (_WEBSITE_ROOT, _REPO_ROOT):
    if path not in sys.path:
        sys.path.insert(0, path)

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from api.routers.calibration import router as calibration_router
from api.routers.database import router as database_router
from api.routers.engagement import router as engagement_router

app = FastAPI(
    title="TiRisk Calibration API",
    version="1.0.0",
    description="Free calibration checker for credit-risk models.",
    docs_url="/docs" if os.getenv("TIRISK_ENABLE_DOCS", "true").lower() == "true" else None,
    redoc_url=None,
)

allowed_hosts = os.getenv(
    "TIRISK_ALLOWED_HOSTS",
    "localhost,127.0.0.1,0.0.0.0,tirisk.com,www.tirisk.com",
)
app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=[host.strip() for host in allowed_hosts.split(",") if host.strip()],
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        origin.strip()
        for origin in os.getenv(
            "TIRISK_CORS_ORIGINS",
            "http://localhost:3000,http://localhost:3001,https://tirisk.com,https://www.tirisk.com",
        ).split(",")
        if origin.strip()
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["content-type"],
)


@app.middleware("http")
async def security_headers(request, call_next):
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "DENY")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    response.headers.setdefault("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
    response.headers.setdefault("Cache-Control", "no-store")
    return response

app.include_router(calibration_router, prefix="/api/v1", tags=["calibration"])
app.include_router(database_router, prefix="/api/v1", tags=["database"])
app.include_router(engagement_router, prefix="/api/v1", tags=["engagement"])


@app.get("/")
async def root() -> dict:
    return {
        "service": "TiRisk Calibration API",
        "status": "ok",
        "health": "/api/v1/health",
        "docs": "/docs",
    }
