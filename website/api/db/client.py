import json
import os
import re
from contextlib import contextmanager
from typing import Any, Iterator
from urllib.parse import parse_qsl, urlencode, urlparse, urlunparse

SAFE_NAME_RE = re.compile(r"[^A-Za-z0-9_.-]+")


def database_url() -> str | None:
    url = os.getenv("TIRISK_DATABASE_URL") or os.getenv("DATABASE_URL")
    if not url:
        return None
    return with_sslmode(url)


def with_sslmode(url: str) -> str:
    """Add a sensible SSL mode for hosted Postgres without breaking local Docker."""
    parsed = urlparse(url)
    if parsed.scheme not in {"postgres", "postgresql"}:
        return url

    params = dict(parse_qsl(parsed.query, keep_blank_values=True))
    if "sslmode" not in params:
        local_hosts = {"localhost", "127.0.0.1", "::1"}
        params["sslmode"] = "disable" if parsed.hostname in local_hosts else "require"
    return urlunparse(parsed._replace(query=urlencode(params)))


def database_enabled() -> bool:
    return bool(database_url())


def database_status() -> dict[str, Any]:
    if not database_enabled():
        return {"enabled": False, "ok": False, "message": "TIRISK_DATABASE_URL is not configured."}
    try:
        with connection() as conn:
            with conn.cursor() as cur:
                cur.execute("select current_database() as database_name, current_user as user_name")
                row = cur.fetchone()
        return {"enabled": True, "ok": True, **dict(row)}
    except Exception as exc:
        return {"enabled": True, "ok": False, "error": type(exc).__name__, "message": str(exc)}


def table_counts(tables: list[str]) -> dict[str, int | None]:
    if not database_enabled():
        return {table: None for table in tables}
    counts: dict[str, int | None] = {}
    with connection() as conn:
        with conn.cursor() as cur:
            for table in tables:
                cur.execute(f"select count(*) as n from {table}")
                row = cur.fetchone()
                counts[table] = int(row["n"])
    return counts


@contextmanager
def connection() -> Iterator[Any]:
    url = database_url()
    if not url:
        raise RuntimeError("TIRISK_DATABASE_URL is not configured.")
    import psycopg
    from psycopg.rows import dict_row

    conn = psycopg.connect(url, row_factory=dict_row)
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def safe_filename(filename: str | None) -> str:
    if not filename:
        return ""
    base = os.path.basename(filename).strip()
    return SAFE_NAME_RE.sub("_", base)[:255]


def insert_row(table: str, payload: dict[str, Any]) -> dict[str, Any] | None:
    if not database_enabled():
        return None
    columns = list(payload.keys())
    values = [json.dumps(v) if isinstance(v, (dict, list)) else v for v in payload.values()]
    placeholders = ", ".join(["%s"] * len(columns))
    column_sql = ", ".join(columns)
    query = f"insert into {table} ({column_sql}) values ({placeholders}) returning id, created_at"
    with connection() as conn:
        with conn.cursor() as cur:
            cur.execute(query, values)
            row = cur.fetchone()
            print(f"[TiRisk DB] inserted table={table} id={row['id']}", flush=True)
            return row


def insert_audit_event(
    *,
    event_type: str,
    status: str,
    request_id: str,
    ip_hash: str,
    user_agent: str,
    metadata: dict[str, Any] | None = None,
) -> None:
    insert_row(
        "audit_events",
        {
            "event_type": event_type,
            "status": status,
            "request_id": request_id,
            "ip_hash": ip_hash,
            "user_agent": user_agent[:500],
            "metadata": metadata or {},
        },
    )
