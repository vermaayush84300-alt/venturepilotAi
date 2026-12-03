# VenturePilot AI — Autonomous Multi-Agent Startup Intelligence Platform

> **"From Startup Idea to Startup Execution"**

VenturePilot AI is an AI-powered multi-agent startup intelligence and execution platform. It transforms raw founder concepts into validated, investor-ready startup blueprints using 8 specialized autonomous agents orchestrated via **LangGraph StateGraph** and **Google Gemini 1.5 Pro**.

---

## 🌟 Architecture & Capabilities

VenturePilot AI choreographs 8 specialized autonomous agents in a stateful, dependency-aware pipeline:

```
                  USER STARTUP IDEA
                          │
                          ▼
              STARTUP CONTEXT ANALYZER
                          │
                          ▼
            CENTRAL AI ORCHESTRATOR (LangGraph)
                          │
          ┌───────────────┴───────────────┐
          ▼                               ▼
[1. Market Research Agent]   [2. Competitor Intelligence Agent]
          │ (Parallel Fan-Out)            │
          └───────────────┬───────────────┘
                          ▼ (Fan-In)
              [3. Business Model Agent]
                          │ (Monetization & Value Prop)
                          ▼
            [4. Financial Intelligence Agent]
                          │ (3-Year P&L & Break-Even)
                          ▼
                 [5. Risk Assessor Agent]
                          │ (Pre-Mortem Failure Audit)
                          ▼
            [6. Validation & Feasibility Agent]
                          │ (Mom-Test Script & MVP Experiments)
          ┌───────────────┴───────────────┐
          ▼                               ▼
[7. Investor Pitch Architect]   [8. Execution Roadmap Planner]
          │ (12-Slide VC Deck)            │ (90-Day Sprints & Backlog)
          └───────────────┬───────────────┘
                          ▼ (Fan-In)
             EXECUTIVE FOUNDER BLUEPRINT
                          │
                          ▼
        LIVE FRONTEND WORKSPACE & AGENT MODULES
```

---

## 🚀 Key Features

### 1. Central Multi-Agent Intelligence Cockpit (`/dashboard/workspace`)
- **Interactive LangGraph Topology Visualizer**: Real-time status badges (`waiting`, `running`, `completed`, `failed`) for each of the 8 agents.
- **Dual Execution Modes**:
  - **🧪 Demo Mode**: Uses the FarmConnect AI benchmark dataset. Guaranteed 100% reliable execution for judge presentations without requiring API keys.
  - **⚡ Live AI Mode**: Live structured generation using **Google Gemini 1.5 Pro** and search adapters.
- **Server-Sent Events (SSE) Live Stream**: Terminal-style activity feed with timestamps, agent step logs, and live progress percentage bar (0% - 100%).
- **Interactive Executive Blueprint**:
  - TAM / SAM / SOM market sizing snapshot
  - Unit economics and target break-even milestone
  - Defensible moats and unaddressed market gaps
  - Pre-mortem risk matrix and safeguard playbook
  - Customer discovery interview questions and MVP experiment designs
  - 12-slide structured venture pitch narrative
  - 90-day milestone sprint deliverables and task backlog
- **Export & Sharing**: One-click Copy Markdown Blueprint, Download Markdown File, and Export Raw JSON.
- **Fault-Tolerant Retries**: Retry any individual agent without re-running the entire graph.

### 2. Eight Dedicated Agent Deep-Dive Views
Each of the 8 agents has a dedicated dashboard route with a startup selector and tailored UI visualizations:
- `/dashboard/market-research` — TAM/SAM/SOM metrics, customer archetypes, macro tailwinds
- `/dashboard/competitors` — Direct competitor comparison matrix, market gaps, defensible moats
- `/dashboard/business-model` — Value proposition, revenue channels, pricing tiers, cost drivers
- `/dashboard/financial-planning` — Initial capital needed, monthly burn rate, break-even target, 3-year growth scenarios
- `/dashboard/risk-analysis` — Severity heatmap, vulnerability hazards, actionable safeguards
- `/dashboard/validation` — Problem-solution fit score, Mom-Test discovery script, lean MVP experiments
- `/dashboard/pitch-deck` — 12-slide presentation structure with key points and visual design suggestions
- `/dashboard/execution-roadmap` — 90-day operational Gantt milestones, priority backlog with suggested roles

### 3. Startup Project Management
- Full CRUD with SQLite database persistence
- Multi-step creation wizard with Zod validation
- In-place quick editing, duplication, and search/filter controls
- Startup detail page with direct launch actions into the AI Workspace

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Lucide React, Recharts |
| **Backend** | Python 3.11+, FastAPI, Pydantic v2, SQLAlchemy, Uvicorn |
| **AI & Multi-Agent** | LangGraph (StateGraph), Google Gemini API (`gemini-1.5-flash` / `gemini-1.5-pro`), Server-Sent Events (SSE) |
| **Database** | SQLite (`venturepilot.db`) |

---

## ⚡ Quick Start & Run Instructions

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher
- **Python**: 3.10 or higher
- **npm**: 9.0 or higher

### 2. Configure Environment Variables
Copy the `.env.example` file:
```bash
cp .env.example .env
```

To enable **Live Gemini Mode**, add your API key in `backend/.env` (or root `.env`):
```ini
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-1.5-flash
```
*(Note: If no API key is provided, the platform seamlessly defaults to **Demo Mode**, ensuring 100% reliable evaluation for hackathons!)*

### 3. Run Backend (Terminal 1)
```bash
# Navigate to repository root
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
```
API runs at: `http://127.0.0.1:8000`
Interactive Swagger Docs at: `http://127.0.0.1:8000/docs`

### 4. Run Frontend (Terminal 2)
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at: `http://localhost:3000`

---

## 🧪 Testing the User Journey

1. Open `http://localhost:3000` — explore the modern landing page.
2. Click **Get Started** or **Dashboard** → View active startups and honest metrics.
3. Open **AI Workspace** (`/dashboard/workspace`):
   - Select any startup (e.g. *QuantumPay Network* or *FarmConnect AI*).
   - Select **Demo Mode** or **Live Gemini AI**.
   - Click **Launch Multi-Agent Analysis**.
   - Watch the live SSE progress bar and execution logs as each of the 8 agents completes.
   - Inspect the **Executive Founder Blueprint**, click on any agent card to see full reports, and click **Export Blueprint**.
4. Visit any of the 8 agent tabs (e.g. `/dashboard/financial-planning` or `/dashboard/pitch-deck`) to see dedicated deep-dive views!
