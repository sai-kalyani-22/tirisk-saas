# TiRisk Website — Quick Start

## Prerequisites
- Node.js 18+
- Python 3.10+

---

## Frontend (Next.js)

```powershell
cd website\frontend
npm install
npm run dev
# Opens at http://localhost:3000
```

The `predev` script automatically copies result JSONs, PDFs, and figures into `public/`.

---

## API (FastAPI — Calibration Checker)

```powershell
cd website\api

# Create a venv (one time)
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt

# Run the server
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
# Opens at http://localhost:8000
# Docs at http://localhost:8000/docs
```

---

## Lottie Animations

Place 7 Lottie JSON files in `frontend/public/animations/`:

| File | Source (LottieFiles search) |
|---|---|
| `hero-pulse.json` | "data analytics pulse dark" |
| `validation-check.json` | "document check shield" |
| `audit-report.json` | "audit report chart" |
| `explainability.json` | "decision tree explainability" |
| `upload.json` | "file upload arrow" |
| `loading-spinner.json` | "loading spinner ring" |
| `success-checkmark.json` | "success checkmark green" |

The site works without them — it uses static icon fallbacks.

---

## Pages

| Route | Description |
|---|---|
| `/` | Home — case study strip, feature grid, CTA |
| `/demo` | Interactive dashboard — dataset tabs, Recharts charts |
| `/reports` | PDF downloads + figure gallery |
| `/calibration` | Free calibration checker (requires API running) |
| `/services` | Services + pricing |
| `/contact` | Lead capture form |
