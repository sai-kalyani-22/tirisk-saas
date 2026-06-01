from __future__ import annotations

import time
from collections import defaultdict, deque
from dataclasses import dataclass

from fastapi import HTTPException, Request


@dataclass(frozen=True)
class RateLimit:
    max_requests: int
    window_seconds: int


_BUCKETS: dict[str, deque[float]] = defaultdict(deque)


def client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",", 1)[0].strip()
    if request.client:
        return request.client.host
    return "unknown"


def enforce_rate_limit(request: Request, limit: RateLimit, *, key_prefix: str) -> None:
    key = f"{key_prefix}:{client_ip(request)}"
    now = time.monotonic()
    bucket = _BUCKETS[key]

    while bucket and now - bucket[0] > limit.window_seconds:
        bucket.popleft()

    if len(bucket) >= limit.max_requests:
        raise HTTPException(
            status_code=429,
            detail=f"Too many requests. Try again in {limit.window_seconds // 60 or 1} minute(s).",
        )

    bucket.append(now)
