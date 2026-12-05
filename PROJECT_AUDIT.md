# VenturePilot project audit

Audit and stabilization pass: 2026-12-05. Scope covered the existing frontend routes/components, FastAPI routes/services, SQLAlchemy models, Gemini/Search integration, environment/deployment templates, agent workflow, and available checks. The existing project and database were retained. The supplied logo screenshot was not copied or embedded.

## Architecture found

- Next.js 14 App Router with React, TypeScript, Tailwind CSS, and Recharts.
- FastAPI and Pydantic backend with SQLAlchemy persistence.
- Existing local database is SQLite; the deployment blueprint provisions PostgreSQL. This preserves the repository's local setup while honoring the production persistence requirement.
- Gemini uses the official `google-genai` SDK. The observed `from google import genai` traceback is consistent with the package being absent from, or mismatched with, the Python environment launching the backend; the dependency and environment instructions are now explicit.
- The StartupPilot chat and Chrome page assistant now use the local Ollama provider (`qwen2.5:3b` by default), so those assistant requests do not call Gemini. Gemini remains in the separate research/document and analysis pipelines.
- Startup document viability evaluation for extracted text now also uses local Ollama structured output. Image OCR still uses Gemini Vision, and Gemini embeddings remain optional for indexing uploaded documents.
- The local assistant is tuned for more careful answers with a lower sampling temperature, an 8k context window, arithmetic/source/uncertainty guidance, and longer request timeouts. These changes reduce guessing but cannot guarantee correctness.
- The prior workflow used LangGraph even though the upgrade prompt prohibited it. It now has a local Python orchestrator.

## Stabilization and implementation completed

- Health endpoint executes a database probe and returns degraded/503 when the DB is unavailable.
- Gemini generation defaults to one attempt and a 25-second timeout to avoid multiplying latency with retries.
- The analysis pipeline runs independent market and competitor agents concurrently, runs dependent work in order, preserves agent outputs, and returns partial/failure status if agents fail.
- Failed-agent retry now re-runs only the selected agent and reloads previously saved outputs. Analysis status is recalculated from persisted agent statuses.
- Removed automatic seeded competitor/announcement, SWOT/TOWS, and roadmap data, as well as heuristic pitch/document scores and fabricated camera extraction. Empty modules now remain empty until data exists; AI evaluation errors are explicit.
- Document intake supports PDF, DOCX, TXT, MD, CSV, JSON, and Gemini Vision extraction for PNG/JPG/WEBP with a 10 MB limit and extracted page markers. It stores project documents and supports project-scoped Gemini embeddings, cosine retrieval, evidence-grounded answers, citations, history, and Markdown report export.
- Added AI Research interface with upload, project selection, question input, retrieved evidence, and history.
- Added real CSV customer segmentation using median imputation, feature scaling, KMeans, and silhouette comparison. Results and dataset metadata are persisted; raw CSV rows are not.
- Financial calculator now derives CAC, LTV, CAC payback, gross/contribution margin, and operating forecasts from founder inputs. Scenario projections remain sensitivity assumptions.
- Added request IDs, structured request logs, a database health check, process-local request/error/latency metrics, and a monitoring UI.
- Added backend tests, Dockerfile, CI workflow, deployment instructions, and updated setup guidance.

## Remaining work from the master prompt

- **RAG:** Only uploaded document content is indexed. External web retrieval, URL metadata, and retrieval evaluation are not yet implemented.
- **Evaluation:** No 100–200 question benchmark dataset, answer correctness evaluator, saved model/prompt comparisons, or evaluation dashboard yet.
- **ML:** Customer segmentation is implemented. Historical demand forecasting and supervised churn prediction need suitable datasets and are not implemented. There is no saved model artifact or retraining workflow.
- **Finance:** Current calculator covers editable revenue/cost, CAC, LTV, runway-related payback, and scenarios. It does not model tax, churn, seasonality, changing cost structures, financing rounds, or AI spending advice. Scenario attainment multipliers remain illustrative sensitivities.
- **Monitoring:** HTTP request timing and agent run counts are real, but counters are process-local. Gemini request latency/tokens/cost, document failure metrics, persistent time series, alerts, and shared rate limiting remain unimplemented.
- **Infrastructure/security:** SQLAlchemy `create_all` is used; Alembic migrations are not configured. Monitoring currently requires sign-in but has no admin-role permission model. Production auth and existing API ownership patterns still warrant a full security review.
- **Validation:** No live Gemini call was made during this pass. A valid key, quota, and provider connectivity still need verification from the configured environment. A local HTTP integration check was not possible because the workspace denied opening a loopback socket. Production build could not finish in this workspace because Next.js received a Windows `EPERM` error while creating output directories, including when a separate build directory was used; retry under the CI Node 20 environment.

## Validation performed

- Python compile check: passed.
- Backend unit tests: 4 passed (RAG chunk splitting/page labels and metrics aggregation).
- Frontend ESLint: passed.
- TypeScript: passed after the finance API type was corrected.
- Next.js production build: blocked by the output directory `EPERM` error above.

No UI feature is described as a completed evaluation benchmark, forecast model, or production monitoring service unless the implementation currently supports it.
