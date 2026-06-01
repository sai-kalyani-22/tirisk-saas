import os
import sys

_API_DIR = os.path.dirname(__file__)
_WEBSITE_ROOT = os.path.abspath(os.path.join(_API_DIR, ".."))
_REPO_ROOT = os.path.abspath(os.path.join(_API_DIR, "..", ".."))
for path in (_WEBSITE_ROOT, _REPO_ROOT):
    if path not in sys.path:
        sys.path.insert(0, path)

from api.db.client import database_status


def main() -> int:
    status = database_status()
    if status["ok"]:
        print(f"database ok: database={status['database_name']} user={status['user_name']}")
        return 0
    print(f"database not ready: {status.get('message') or status.get('error')}")
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
