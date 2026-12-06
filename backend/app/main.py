from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
import json
import logging
import time
import uuid
from backend.app.core.config import settings
from backend.app.database.session import engine, Base, SessionLocal
from backend.app.models.user import User
from backend.app.models.project import Project, ProjectActivity
from backend.app.models.analysis import AnalysisRun, AgentRun, ResearchSource
from backend.app.models.notification import Notification
from backend.app.models.intelligence import ProjectArtifact, ChatMessage
from backend.app.models.phase4 import (
    StartupHealthAssessment, Competitor, CompetitorAnnouncement,
    SWOTAssessment, TOWSStrategy, RoadmapTask, PitchPracticeSession,
    PitchPracticeQA, KnowledgeDocument, KnowledgeChunk, ResearchRun, MLRun,
)
from backend.app.api.v1 import assistant, health, projects, dashboard, profile, analysis, auth, notifications, intelligence, exports, phase4, documents, monitoring, ml
from backend.app.services.runtime_metrics import runtime_metrics

def init_db():
    settings.validate_startup()
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if settings.APP_ENV != "production":
            user = db.query(User).filter(User.id == settings.DEFAULT_USER_ID).first()
            if not user:
                user = User(
                    id=settings.DEFAULT_USER_ID,
                    full_name=settings.DEFAULT_USER_NAME,
                    email=settings.DEFAULT_USER_EMAIL,
                    hashed_password=""
                )
                db.add(user)
                db.commit()
            elif user.full_name != settings.DEFAULT_USER_NAME:
                # Refresh only the demo display name; keep the existing account ID,
                # email, credentials, and all project ownership intact.
                user.full_name = settings.DEFAULT_USER_NAME
                db.commit()
    finally:
        db.close()

@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="StartupPilot AI Complete Prototype REST API — Multi-Agent Startup Intelligence Platform",
    lifespan=lifespan
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.middleware("http")
async def request_observability(request: Request, call_next):
    request_id = request.headers.get("x-request-id", "")[:100] or str(uuid.uuid4())
    request.state.request_id = request_id
    started = time.perf_counter()
    status_code = 500
    try:
        response = await call_next(request)
        status_code = response.status_code
    except Exception:
        logging.getLogger("venturepilot.request").exception(
            json.dumps({"event": "request_failed", "request_id": request_id, "method": request.method, "path": request.url.path})
        )
        raise
    finally:
        duration = time.perf_counter() - started
        if request.url.path != "/api/v1/monitoring/metrics":
            runtime_metrics.observe_request(request.method, request.url.path, status_code, duration)
        logging.getLogger("venturepilot.request").info(json.dumps({
            "event": "request_complete", "request_id": request_id,
            "method": request.method, "path": request.url.path,
            "status_code": status_code, "duration_ms": round(duration * 1000, 1),
        }))
    response.headers["X-Request-ID"] = request_id
    return response

# Include API v1 Routers
app.include_router(health.router, prefix=settings.API_V1_PREFIX)
app.include_router(assistant.router, prefix=settings.API_V1_PREFIX)
app.include_router(auth.router, prefix=settings.API_V1_PREFIX)
app.include_router(notifications.router, prefix=settings.API_V1_PREFIX)
app.include_router(projects.router, prefix=settings.API_V1_PREFIX)
app.include_router(dashboard.router, prefix=settings.API_V1_PREFIX)
app.include_router(profile.router, prefix=settings.API_V1_PREFIX)
app.include_router(analysis.router, prefix=settings.API_V1_PREFIX)
app.include_router(intelligence.router, prefix=settings.API_V1_PREFIX)
app.include_router(exports.router, prefix=settings.API_V1_PREFIX)
app.include_router(phase4.router, prefix=settings.API_V1_PREFIX)
app.include_router(documents.router, prefix=settings.API_V1_PREFIX)
app.include_router(monitoring.router, prefix=settings.API_V1_PREFIX)
app.include_router(ml.router, prefix=settings.API_V1_PREFIX)

@app.get("/")
def root():
    return {
        "message": "Welcome to StartupPilot AI API",
        "tagline": "Plan Smart. Build Better.",
        "docs": "/docs",
        "status": "online"
    }
