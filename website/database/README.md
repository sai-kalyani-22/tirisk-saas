# TiRisk Database Framework

This folder contains the production-ready database schema for safe TiRisk reviewer and lead tracking.

Use this database only for interaction metadata:

- contact leads
- subscription interest
- calibration run summaries
- report download events
- audit events

Do not store raw uploaded credit files, borrower IDs, addresses, SSNs, or client PII in this first launch version.

## Local/Hosted Setup

For local PostgreSQL testing, see `LOCAL_TESTING.md`.

For hosted setup:

1. Create a Supabase project.
2. Open Supabase SQL Editor.
3. Run `schema.sql`.
4. Copy the pooled Postgres connection string.
5. Set this backend environment variable. Prefer the Supabase **Session Pooler** URI for free IPv4-compatible local/Render connections:

```powershell
$env:TIRISK_DATABASE_URL="postgresql://postgres.PROJECT_REF:YOUR_PASSWORD@aws-1-us-east-2.pooler.supabase.com:5432/postgres"
```

For Render, add the same value as an environment variable on the API service.

## Backend Environment Variables

```text
TIRISK_DATABASE_URL=postgresql://...
TIRISK_IP_HASH_SALT=replace-with-long-random-secret
TIRISK_CORS_ORIGINS=https://your-vercel-domain.vercel.app,http://localhost:3000
TIRISK_ALLOWED_HOSTS=your-render-api.onrender.com,localhost,127.0.0.1
TIRISK_ENABLE_DOCS=false
```

## Local Connection Test

After setting `TIRISK_DATABASE_URL`, run:

```powershell
cd C:\Users\manoj\Desktop\Freevidya\TiRisk\website\api
python check_database.py
```

Expected output:

```text
database ok: database=postgres user=postgres.PROJECT_REF
```

## Privacy Rule

The calibration upload endpoint processes files in memory and stores only metrics/metadata in `demo_runs`.
