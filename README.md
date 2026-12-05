# StartupPilot AI

StartupPilot is a startup planning workspace built with Next.js, FastAPI, SQLAlchemy, and the official Google GenAI Python SDK. This repository includes live Gemini features, clearly labeled demo data, document-grounded research, editable finance calculations, customer clustering, and runtime request monitoring.

## What works today

- **AI workspace:** eight startup analysis agents run through a Python orchestrator. Independent market and competitor research runs concurrently; dependent agents run in order. Failed agents are reported as partial/failed and can be retried individually.
- **Gemini:** server-side API integration using `google-genai`. The Gemini key must stay in the backend environment; never use a `NEXT_PUBLIC_` key.
- **AI Research:** PDF, DOCX, TXT, MD, CSV, and JSON documents are extracted, chunked, indexed with Gemini embeddings, and retrieved by project before Gemini answers. PNG/JPG/WEBP notes can be transcribed and assessed with Gemini Vision. Source passage citations, research history, and Markdown exports are available. Research is limited to uploaded project documents; web research is not part of this RAG endpoint.
- **Financial Planning:** forecasts and scenarios are calculated from editable assumptions, including fixed costs, acquisition spend, variable costs, customer life, and conversion. Outputs are estimates, not verified results.
- **ML Intelligence:** customer segmentation runs KMeans models on a user uploaded CSV, imputes missing numeric values, scales features, and compares silhouette scores. It does not claim supervised prediction accuracy.
- **Monitoring:** request count, 5xx count, average and p95 response time, and saved agent status counts. Runtime HTTP counters are process local and reset on restart.
- **Demo Mode:** uses a fixed illustrative benchmark dataset. Demo outputs are examples, not live market research or verified company data.

The feature audit and remaining limitations are documented in [PROJECT_AUDIT.md](PROJECT_AUDIT.md).

## Stack and data

| Layer | Technology |
|---|---|
| Frontend | Next.js 14, React, TypeScript, Tailwind CSS, Recharts |
| Backend | Python 3.11, FastAPI, Pydantic, SQLAlchemy |
| AI | Google GenAI SDK (`google-genai`), Gemini generation and embeddings |
| Local database | Existing SQLite database (`venturepilot.db`) |
| Production database | PostgreSQL through `DATABASE_URL` |

The app keeps the existing database architecture. SQLAlchemy `create_all` adds new tables on startup; versioned Alembic migrations are not configured yet. Back up production data before deployments that change schema.

## Local setup (PowerShell)

From the repository root:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r backend/requirements.txt
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env.local
```

Add `GEMINI_API_KEY` to `backend/.env`, then start the API:

```powershell
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
```

In another terminal:

```powershell
Set-Location frontend
npm ci
npm run dev
```

Open `http://localhost:3000`. API docs are at `http://127.0.0.1:8000/docs` and the database-backed health check is `/api/v1/health`.

If startup reports `cannot import name 'genai' from 'google'`, install the project dependency in the same Python environment used to launch Uvicorn:

```powershell
python -m pip install --upgrade google-genai
python -c "from google import genai; print('Gemini SDK import works')"
```

Do not install the unrelated `google` package. Confirm `python` and `python -m pip` point to the active virtual environment.

## Environment and deployment

Use [backend/.env.example](backend/.env.example), [frontend/.env.example](frontend/.env.example), and [DEPLOYMENT.md](DEPLOYMENT.md). For Vercel, set `NEXT_PUBLIC_API_BASE_URL` to the deployed API URL plus `/api/v1`. For Render/Railway, configure `GEMINI_API_KEY`, a persistent PostgreSQL `DATABASE_URL`, a strong `JWT_SECRET`, HTTPS `FRONTEND_URL` and `BACKEND_URL`, and exact `CORS_ORIGINS` in the provider's secret settings.

The Render blueprint is [render.yaml](render.yaml). The backend Docker image is [backend/Dockerfile](backend/Dockerfile). Never commit `.env` files or credentials.

## Checks

```powershell
python -m unittest discover -s backend/tests -v
python -m compileall -q backend
Set-Location frontend
npm run lint
npx tsc --noEmit
npm run build
```

CI runs backend unit tests and frontend lint, type checking, and production build. Gemini network calls are not made by the unit tests.

## Current limitations

- AI evaluation benchmarking and persisted evaluation comparisons are not implemented.
- RAG currently indexes uploaded document content only; external web sources are not implemented.
- ML currently provides unsupervised customer segmentation; demand forecasting and churn models need suitable historical datasets and are not implemented.
- Monitoring does not yet persist Gemini token usage, estimated cost, or model latency. Request aggregates are memory only, and rate limiting is currently limited to AI routes.
- Finance scenario multipliers are planning sensitivities, not evidence-based market scenarios. Taxes, seasonality, changing expenses, financing, and churn are not modeled.
- Production database migrations, persistent shared rate limiting, and admin-role authorization for monitoring remain deployment work.
