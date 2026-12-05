# StartupPilot deployment

## Local setup

1. Create `backend/.env` from `backend/.env.example`. Install [Ollama for Windows](https://ollama.com/download/windows) and run `ollama pull qwen2.5:3b`; Ollama must stay running while using Assistant or Chrome page analysis.
2. Create `frontend/.env.local` from `frontend/.env.example`.
3. Install and start the backend:

   ```powershell
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r backend/requirements.txt
   uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
   ```

4. In another terminal:

   ```powershell
   cd frontend
   npm ci
   npm run dev
   ```

5. Visit `http://localhost:3000/dashboard/assistant`. In Settings, use **Test local AI connection** to check Ollama. For Gemini-powered research/analysis modules, optionally set `GEMINI_API_KEY` in `backend/.env` and restart the backend.

For more careful local answers, the assistant uses a low Ollama temperature, an 8k context window, and a longer response timeout. This reduces speculative answers but cannot guarantee correctness; verify important decisions against reliable sources. A larger model can improve answer quality further if your computer has enough memory.

The root `.env.example` and `.env.production.example` are compatibility templates. Never put a real key in a `NEXT_PUBLIC_*` variable or commit a secret file.

## Vercel frontend

1. Import the repository in Vercel and set the project root to `frontend`.
2. Add `NEXT_PUBLIC_API_BASE_URL=https://YOUR-BACKEND-HOST/api/v1` in the Vercel project environment settings. Set it for Preview and Production as appropriate, then redeploy because Next.js embeds public variables at build time.
3. Add the final Vercel site origin (for example `https://your-app.vercel.app`) to backend `FRONTEND_URL` and `CORS_ORIGINS`.

## Render backend

The repository includes `render.yaml` with a persistent PostgreSQL database. Review the database plan and its cost/retention terms before creating resources. In Render, set the prompted secrets and origins:

The Blueprint builds the backend with Docker using `backend/Dockerfile` and the repository root as its context. If deploying an existing manually configured Docker service, set **Dockerfile Path** to `backend/Dockerfile`, **Docker Context** to `.`, and leave **Root Directory** blank (repository root). The supplied build log's `COPY backend ./backend ... "/backend": not found` means the context was set to a directory that does not contain the repository's `backend/` folder. Save the settings and deploy again. For a native Python service instead of Docker, use runtime Python 3, `PYTHON_VERSION=3.11.9`, Build Command `pip install -r backend/requirements.txt`, and Start Command `uvicorn backend.app.main:app --host 0.0.0.0 --port $PORT`.

- `GEMINI_API_KEY`: optional secret from Google AI Studio for Gemini-dependent research and analysis modules; local assistant chat does not use it.
- `OLLAMA_BASE_URL`: URL reachable from the backend service for your Ollama instance. The local default `http://127.0.0.1:11434` works only when Ollama runs on the same computer as the backend. Use an appropriately secured endpoint for a remote deployment.
- `OLLAMA_MODEL`: installed model name, default `qwen2.5:3b`.
- `ASSISTANT_PROVIDER`: `ollama`.
- `JWT_SECRET`: Render generates this through the blueprint.
- `FRONTEND_URL` and `CORS_ORIGINS`: the exact deployed frontend origin, without a trailing slash. `BACKEND_URL` should be the public API origin. Both URLs must use HTTPS in production.
- `CHROME_EXTENSION_ID`: optional at first; set it after loading the unpacked extension if its ID is stable. This allows the extension origin through CORS.

The backend rejects production startup with the development JWT secret or a SQLite database URL. The blueprint attaches the PostgreSQL connection string through `DATABASE_URL`. The chat assistant uses the configured Ollama endpoint; this does not run Ollama inside Render. Configure a reachable Ollama host before using chat. Gemini is optional for Ollama chat but still required by Gemini-dependent analysis and document research features. Keep a database backup before changing schema or service plans. The app initializes new tables with SQLAlchemy `create_all`; a versioned Alembic migration workflow is not currently configured.

If you deploy the backend on Railway instead, create a persistent PostgreSQL service and set the same backend variables in Railway's service environment. Do not deploy SQLite on an ephemeral container filesystem.

## Chrome side panel

1. Open `chrome://extensions`, enable **Developer mode**, select **Load unpacked**, and choose this repository's `chrome-extension` folder.
2. Click the extension toolbar button to open the side panel.
3. Enter your backend origin, such as `http://localhost:8000` for local use or your HTTPS Render URL, then press **Save** and grant Chrome access to that origin.
4. To allow calls to the deployed backend, copy the extension ID shown on `chrome://extensions` into backend `CHROME_EXTENSION_ID`, then restart/redeploy the backend.
5. Enter the deployed frontend origin in **Website URL**. Sign into StartupPilot, open Settings, copy the temporary sign-in token, and paste it into **Sign-in token**. Press **Save**. Choose a page action to read and send the current page. The extension does not read or transmit page contents merely because the side panel opened. Follow-up questions include page context only until **Forget page context** is selected.

The extension stores chat and endpoint preferences in Chrome local storage. On a local setup, Chrome sends page text to the backend at `localhost:8000`, which forwards it to Ollama at `localhost:11434`; the page is not sent to Gemini.

## Known deployment limits

- AI request throttling is in-memory per backend process. Use a shared Redis-backed limiter or gateway policy before scaling to multiple backend instances.
- Assistant conversation history is stored locally in the browser; it is not synchronized to the backend or across devices.
- The current login layer still uses the existing client/token architecture. Settings and assistant browser history are per browser profile.
- In production the Assistant connection check requires a valid seven-day sign-in token. The extension stores this bearer token in Chrome local storage; clear or replace it after signing out or when it expires.
- Local model answers do not include web search unless a search provider is separately configured. The assistant labels unavailable current evidence instead of claiming it was verified.
- The existing upload/document-validation feature remains available. The assistant API accepts text context, not arbitrary file uploads.
