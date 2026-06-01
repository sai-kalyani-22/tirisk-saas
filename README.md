# TiRisk SaaS

Commercial product shell for TiRisk: the public website, free calibration checker, lead capture flows, report downloads, and production API/database integration.

This repository is intentionally separate from the TiRisk research repository. Keep model experiments, raw datasets, notebooks, cached tensors, and paper artifacts in the research repo. Keep customer-facing product code and deployment configuration here.

## Applications

- `website/frontend` - Next.js marketing site and product UI
- `website/api` - FastAPI calibration, engagement, and database API
- `website/database` - PostgreSQL schema plus local Docker setup
- `website/demo_data` - approved public demo prediction files only
- `docs` - commercial planning and operating notes

## Local Database

```powershell
cd website/database
docker compose -f docker-compose.local.yml up -d
```

Local database URL:

```text
postgresql://tirisk:tirisk_local_password@localhost:5433/tirisk_local
```

## Backend

```powershell
cd website/api
$env:TIRISK_DATABASE_URL="postgresql://tirisk:tirisk_local_password@localhost:5433/tirisk_local"
$env:TIRISK_IP_HASH_SALT="replace-with-a-long-random-secret"
$env:TIRISK_CORS_ORIGINS="http://localhost:3000"
$env:TIRISK_ALLOWED_HOSTS="localhost,127.0.0.1,0.0.0.0"
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Health checks:

- `http://localhost:8000/api/v1/health`
- `http://localhost:8000/api/v1/database/health`

## Frontend

```powershell
cd website/frontend
$env:NEXT_PUBLIC_API_URL="http://localhost:8000"
$env:TIRISK_API_URL="http://localhost:8000"
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production Notes

- Frontend: Vercel, root directory `website/frontend`
- API: Render, root directory `website/api`
- Database: Supabase Postgres session pooler connection string
- Never commit `.env`, database passwords, API keys, client uploads, or raw credit datasets
- Rotate any credential that has been pasted into logs, chat, screenshots, or terminal history

## Current Product Scope

- Public demo site
- Free calibration checker with CSV validation
- Lead/contact capture
- Report download tracking
- Supabase/Postgres engagement storage
- Local Postgres testing setup

Next major product step: authenticated admin/client dashboard for lead review, paid upload workflow, and report generation orchestration.
