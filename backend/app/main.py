from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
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
    PitchPracticeQA, KnowledgeDocument
)
from backend.app.api.v1 import health, projects, dashboard, profile, analysis, auth, notifications, intelligence, exports, phase4, documents

def init_db():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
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
    finally:
        db.close()

@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="VenturePilot AI Complete Prototype REST API — Multi-Agent Startup Intelligence Platform",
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

# Include API v1 Routers
app.include_router(health.router, prefix=settings.API_V1_PREFIX)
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

@app.get("/")
def root():
    return {
        "message": "Welcome to VenturePilot AI API",
        "tagline": "From Startup Idea to Startup Execution",
        "docs": "/docs",
        "status": "online"
    }
