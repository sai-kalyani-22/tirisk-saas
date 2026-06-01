import hashlib
import os
import uuid

from fastapi import Request


def client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",", 1)[0].strip()
    return request.client.host if request.client else "unknown"


def hash_ip(ip: str) -> str:
    salt = os.getenv("TIRISK_IP_HASH_SALT", "tirisk-local-dev")
    return hashlib.sha256(f"{salt}:{ip}".encode("utf-8")).hexdigest()


def request_context(request: Request) -> dict[str, str]:
    request_id = request.headers.get("x-request-id") or str(uuid.uuid4())
    user_agent = request.headers.get("user-agent") or "unknown"
    return {
        "request_id": request_id,
        "ip_hash": hash_ip(client_ip(request)),
        "user_agent": user_agent,
    }
