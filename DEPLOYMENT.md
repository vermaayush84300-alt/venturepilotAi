# StartupPilot deployment

## Local setup

1. Create `backend/.env` from `backend/.env.example`; add a Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey).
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

5. Visit `http://localhost:3000/dashboard/assistant`. Use Settings → Test Gemini connection to check the configured backend key.

The root `.env.example` and `.env.production.example` are compatibility templates. Never put a real key in a `NEXT_PUBLIC_*` variable or commit a secret file.

## Vercel frontend

1. Import the repository in Vercel and set the project root to `frontend`.
2. Add `NEXT_PUBLIC_API_BASE_URL=https://YOUR-BACKEND-HOST/api/v1` in the Vercel project environment settings. Set it for Preview and Production as appropriate, then redeploy because Next.js embeds public variables at build time.
3. Add the final Vercel site origin (for example `https://your-app.vercel.app`) to backend `FRONTEND_URL` and `CORS_ORIGINS`.

## Render backend

The repository includes `render.yaml` with a persistent PostgreSQL database. Review the database plan and its cost/retention terms before creating resources. In Render, set the prompted secrets and origins:

- `GEMINI_API_KEY`: secret from Google AI Studio.
- `JWT_SECRET`: Render generates this through the blueprint.
- `FRONTEND_URL` and `CORS_ORIGINS`: the exact deployed frontend origin, without a trailing slash. `BACKEND_URL` should be the public API origin. Both URLs must use HTTPS in production.
- `CHROME_EXTENSION_ID`: optional at first; set it after loading the unpacked extension if its ID is stable. This allows the extension origin through CORS.

The backend rejects production startup with the development JWT secret or a SQLite database URL. The blueprint attaches the PostgreSQL connection string through `DATABASE_URL`. Keep a database backup before changing schema or service plans. The app initializes new tables with SQLAlchemy `create_all`; a versioned Alembic migration workflow is not currently configured.

If you deploy the backend on Railway instead, create a persistent PostgreSQL service and set the same backend variables in Railway's service environment. Do not deploy SQLite on an ephemeral container filesystem.

## Chrome side panel

1. Open `chrome://extensions`, enable **Developer mode**, select **Load unpacked**, and choose this repository's `chrome-extension` folder.
2. Click the extension toolbar button to open the side panel.
3. Enter your backend origin, such as `http://localhost:8000` for local use or your HTTPS Render URL, then press **Save** and grant Chrome access to that origin.
4. To allow calls to the deployed backend, copy the extension ID shown on `chrome://extensions` into backend `CHROME_EXTENSION_ID`, then restart/redeploy the backend.
5. Enter the deployed frontend origin in **Website URL**. Sign into StartupPilot, open Settings, copy the temporary sign-in token, and paste it into **Sign-in token**. Press **Save**. Choose a page action to read and send the current page. The extension does not read or transmit page contents merely because the side panel opened. Follow-up questions include page context only until **Forget page context** is selected.

The extension stores chat and endpoint preferences in Chrome local storage. Gemini credentials stay on the backend.

## Known deployment limits

- AI request throttling is in-memory per backend process. Use a shared Redis-backed limiter or gateway policy before scaling to multiple backend instances.
- Assistant conversation history is stored locally in the browser; it is not synchronized to the backend or across devices.
- The current login layer still uses the existing client/token architecture. Settings and assistant browser history are per browser profile.
- In production the Assistant and Gemini connection check require a valid seven-day sign-in token. The extension stores this bearer token in Chrome local storage; clear or replace it after signing out or when it expires.
- Gemini responses are generated without web search grounding. The assistant does not claim that uncited market facts are verified; independently validate estimates and time-sensitive details.
- The existing upload/document-validation feature remains available. The assistant API accepts text context, not arbitrary file uploads.
