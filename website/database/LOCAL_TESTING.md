# Local Database Testing

Use a local PostgreSQL database when you want to test leads, demo runs,
subscription interest, report downloads, and audit events without touching
production Supabase.

The backend expects PostgreSQL because the schema uses `uuid`, `jsonb`, and
`pgcrypto`.

## Required Software

Install one of these before creating the local database:

| Option | Install | Best for |
|---|---|---|
| Docker Desktop | https://www.docker.com/products/docker-desktop/ | Easiest repeatable local database |
| PostgreSQL 16 | https://www.postgresql.org/download/windows/ | Native Windows database without Docker |

Current commands below assume Docker Desktop is installed. If Docker is not
installed, use Option B after installing PostgreSQL.

## Option A: Docker Desktop

From the repository root:

```powershell
cd C:\Users\manoj\Desktop\Freevidya\TiRisk\website\database
docker compose -f docker-compose.local.yml up -d
```

Connection string:

```powershell
$env:TIRISK_DATABASE_URL="postgresql://tirisk:tirisk_local_password@localhost:5433/tirisk_local"
```

Then test:

```powershell
cd C:\Users\manoj\Desktop\Freevidya\TiRisk\website\api
$env:TIRISK_DATABASE_URL="postgresql://tirisk:tirisk_local_password@localhost:5433/tirisk_local"
$env:TIRISK_IP_HASH_SALT="tirisk-local-test-change-me"
$env:TIRISK_CORS_ORIGINS="http://localhost:3000"
$env:TIRISK_ALLOWED_HOSTS="localhost,127.0.0.1,0.0.0.0"
$env:TIRISK_ENABLE_DOCS="true"

python check_database.py
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Expected:

```text
database ok: database=tirisk_local user=tirisk
```

Open:

```text
http://localhost:8000/api/v1/database/health
```

Expected table counts:

```json
{
  "enabled": true,
  "ok": true,
  "database_name": "tirisk_local",
  "user_name": "tirisk"
}
```

## Option B: Local PostgreSQL Without Docker

Install PostgreSQL 16, then run:

```powershell
createdb tirisk_local
psql -d tirisk_local -f C:\Users\manoj\Desktop\Freevidya\TiRisk\website\database\schema.sql
```

Use a connection string like:

```powershell
$env:TIRISK_DATABASE_URL="postgresql://postgres:YOUR_LOCAL_PASSWORD@localhost:5432/tirisk_local"
```

## Frontend Local Test

In a second terminal:

```powershell
cd C:\Users\manoj\Desktop\Freevidya\TiRisk\website\frontend
$env:NEXT_PUBLIC_API_URL="http://localhost:8000"
$env:TIRISK_API_URL="http://localhost:8000"
npm.cmd run dev
```

Open:

```text
http://localhost:3000
```

## Full Flow Checklist

1. Open `/contact` and submit a test lead.
2. Check `leads` table count increased.
3. Open `/calibration` and upload a real prediction CSV.
4. Check `demo_runs` and `audit_events` table counts increased.
5. Upload a CSV with optional `segment` column.
6. Confirm segment audit appears in the UI.
7. Trigger email gate/subscription interest.
8. Check `subscription_interest` table count increased.
9. Download a report.
10. Check `report_downloads` table count increased.

## Useful SQL

```sql
select count(*) from leads;
select count(*) from demo_runs;
select count(*) from subscription_interest;
select count(*) from report_downloads;
select count(*) from audit_events;

select created_at, name, company, email, status
from leads
order by created_at desc
limit 10;

select created_at, file_name, row_count, auc, ece_cal, status
from demo_runs
order by created_at desc
limit 10;
```

## Reset Local Data

For Docker:

```powershell
cd C:\Users\manoj\Desktop\Freevidya\TiRisk\website\database
docker compose -f docker-compose.local.yml down -v
docker compose -f docker-compose.local.yml up -d
```

This deletes only the local Docker database volume.
