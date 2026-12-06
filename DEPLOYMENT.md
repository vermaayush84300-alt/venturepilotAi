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

## Vercel frontend and backend

This repository is configured as a Vercel multi-service project. The `frontend` service builds Next.js from `frontend/`; the `backend` service exposes FastAPI from the repository root. Vercel rewrites `/api/*` to FastAPI and all other paths to Next.js. The browser therefore uses the same-origin `/api/v1` URL in production, with no public backend URL or cross-origin setup required.

1. Import this repository in Vercel. In **Settings → Build and Deployment → Framework Preset**, select **Services**. Vercel requires this project framework for the `services` configuration in `vercel.json` to build both apps.
2. Leave the project root directory at the repository root. The service roots are configured in `vercel.json`; do not set the Vercel project root to `frontend`.
3. Add these environment variables under **Settings → Environment Variables** for Production (and Preview if needed):

   - `APP_ENV=production`
   - `DATABASE_URL`: a persistent PostgreSQL connection URL. Vercel does not provide a persistent local database for this app; attach an external managed PostgreSQL database.
   - `JWT_SECRET`: a newly generated random value of at least 32 characters. Never use a key committed to the repository.
   - `ASSISTANT_PROVIDER=ollama` if using a remote Ollama service. Add `OLLAMA_BASE_URL` pointing to an Ollama endpoint reachable over the internet. Ollama on your own PC at `127.0.0.1` is not reachable from Vercel. If no remote Ollama URL is set, the AI assistant reports that it is not configured; the rest of the app can still start.
   - Optional `GEMINI_API_KEY` for Gemini-powered research and analysis. It is not used as a substitute for the Ollama assistant.
   - Optional `FRONTEND_URL` and `BACKEND_URL` if your app needs absolute HTTPS origins. The frontend and backend share the same deployment domain; these can both be set to that origin after the first deployment. Same-origin browser API requests do not need CORS configuration.

4. Deploy. After the first deployment, test `https://YOUR-APP.vercel.app/api/v1/health`. Check **Deployments → Build Logs** if a service does not build. The FastAPI app initializes its schema on startup with SQLAlchemy `create_all`; this project does not yet include versioned Alembic migrations.

Vercel runs the FastAPI app as a Python Function, not a persistent Uvicorn server. Long AI calls are subject to the function duration limits of your Vercel plan and service configuration. The production AI assistant needs a reachable remote model endpoint; a local Ollama process on your computer cannot serve the deployed app.

## Optional Render backend

Deploy only the API as a **Web Service**, not a Static Site or Blueprint:

1. Choose **New → Web Service**, then enter the public repository URL and select branch `main`.
2. Select **Docker**. Leave **Root Directory** blank and set **Dockerfile Path** to `backend/Dockerfile`. The Docker build context must be the repository root; this is required for `COPY backend/...` in the Dockerfile.
3. Select the free compute plan for a no-compute-charge test deployment, or review Render's price before selecting a paid plan. Free services can spin down and have limited CPU/RAM.
4. Add the required variables below. Use Render's **Generate** control for `JWT_SECRET`; do not reuse or commit a local secret.
5. Deploy and check `https://YOUR-BACKEND-HOST/api/v1/health`.

Required production variables:

- `APP_ENV=production`
- `DATABASE_URL`: a persistent PostgreSQL connection URL. This backend-only setup does not create a database. Do not use SQLite on Render's ephemeral filesystem.
- `JWT_SECRET`: a random value of at least 32 characters. Generate it in Render.
- `BACKEND_URL`: the final HTTPS API origin, without `/api/v1`.
- `FRONTEND_URL`: the HTTPS site origin that will call the API. If the frontend is not deployed yet, set this when you have its URL before using browser features.
- `CORS_ORIGINS`: comma-separated frontend origins, without trailing slashes. Set to the exact frontend origin; don't use `*` with credentials.
- `ASSISTANT_PROVIDER=ollama`
- `OLLAMA_BASE_URL`: an Ollama endpoint reachable from Render. `http://127.0.0.1:11434` points inside the Render container, not to Ollama on your PC.

Optional variables include `OLLAMA_MODEL=qwen2.5:3b`, `OLLAMA_TIMEOUT_SECONDS=180`, `OLLAMA_TEMPERATURE=0.15`, `OLLAMA_NUM_CTX=8192`, `CHROME_EXTENSION_ID`, and `GEMINI_API_KEY` (only for Gemini-dependent research/analysis features). Password recovery is disabled in production until an email reset provider is configured. The app creates new database tables with SQLAlchemy `create_all`; a versioned Alembic migration workflow is not yet configured. `render.yaml` remains available for an optional full-stack Blueprint but is not needed for this manual backend-only setup.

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
- Password reset is unavailable in production until an email delivery provider is configured.
- In production the Assistant connection check requires a valid seven-day sign-in token. The extension stores this bearer token in Chrome local storage; clear or replace it after signing out or when it expires.
- Local model answers do not include web search unless a search provider is separately configured. The assistant labels unavailable current evidence instead of claiming it was verified.
- The existing upload/document-validation feature remains available. The assistant API accepts text context, not arbitrary file uploads.
