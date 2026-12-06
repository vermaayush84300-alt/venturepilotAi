# StartupPilot AI

StartupPilot is a startup planning workspace built with Next.js, FastAPI, and SQLAlchemy. The chat assistant runs a local Ollama model and can analyze a webpage through its Chrome side panel without sending that chat to Gemini. Other research and analysis modules can use Gemini when configured.

## What works today

- **AI workspace:** eight startup analysis agents run through a Python orchestrator. Independent market and competitor research runs concurrently; dependent agents run in order. Failed agents are reported as partial/failed and can be retried individually.
- **Assistant and Chrome:** chat uses the locally hosted `qwen2.5:3b` model through Ollama. The optional Chrome side panel reads a page only when you choose an action and sends its text to the configured backend/local model.
- **Document validation:** extracted text from PDF, DOCX, TXT, MD, CSV, and JSON uploads is evaluated by the local Ollama model. Image OCR/vision evaluation still uses Gemini Vision.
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
| Assistant | Ollama local model (`qwen2.5:3b` by default) |
| Other AI features | Google GenAI SDK (`google-genai`), Gemini generation and embeddings |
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

To use the local assistant, install Ollama and start it with the configured model:

Install [Ollama for Windows](https://ollama.com/download/windows), then download the assistant model once:

```powershell
ollama pull qwen2.5:3b
```

Ollama for Windows runs in the background. Keep it running while using the assistant. If the local endpoint is not available, start `ollama serve`. The default backend URL is `http://127.0.0.1:11434`. For the assistant alone, a Gemini key is not required. Other market/document analysis features still use Gemini and need `GEMINI_API_KEY` if you want those modules enabled.

Start the API in another terminal:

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

If a Gemini-powered analysis feature reports `cannot import name 'genai' from 'google'`, install the project dependency in the same Python environment used to launch Uvicorn:

```powershell
python -m pip install --upgrade google-genai
python -c "from google import genai; print('Gemini SDK import works')"
```

Do not install the unrelated `google` package. Confirm `python` and `python -m pip` point to the active virtual environment.

## Environment and deployment

Use [backend/.env.example](backend/.env.example), [frontend/.env.example](frontend/.env.example), and [DEPLOYMENT.md](DEPLOYMENT.md). The repository has a Vercel multi-service setup; select **Services** as the Framework Preset and configure a persistent PostgreSQL `DATABASE_URL` and strong `JWT_SECRET`. For deployed assistant chat, configure an Ollama URL reachable from the cloud. Set `GEMINI_API_KEY` only if you also want the Gemini-dependent research/analysis modules.

For a backend-only Render Web Service, use [backend/Dockerfile](backend/Dockerfile) with the repository root as Docker context; setup steps are in [DEPLOYMENT.md](DEPLOYMENT.md). [render.yaml](render.yaml) is optional for a full-stack Blueprint. Never commit `.env` files or credentials.

## Checks

```powershell
python -m unittest discover -s backend/tests -v
python -m compileall -q backend
Set-Location frontend
npm run lint
npx tsc --noEmit
npm run build
```

CI runs backend unit tests and frontend lint, type checking, and production build. Network model calls are not made by the unit tests.

## Current limitations

- AI evaluation benchmarking and persisted evaluation comparisons are not implemented.
- RAG currently indexes uploaded document content only; external web sources are not implemented.
- ML currently provides unsupervised customer segmentation; demand forecasting and churn models need suitable historical datasets and are not implemented.
- Monitoring does not yet persist Gemini token usage, estimated cost, or model latency. Request aggregates are memory only, and rate limiting is currently limited to AI routes.
- Finance scenario multipliers are planning sensitivities, not evidence-based market scenarios. Taxes, seasonality, changing expenses, financing, and churn are not modeled.
- Production database migrations, persistent shared rate limiting, and admin-role authorization for monitoring remain deployment work.
