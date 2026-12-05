from fastapi import APIRouter, HTTPException
from datetime import datetime
from sqlalchemy import text
from backend.app.core.config import settings
from backend.app.database.session import engine

router = APIRouter()

@router.get("/health", tags=["Health"])
def health_check():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
    except Exception as error:
        raise HTTPException(status_code=503, detail={
            "status": "degraded",
            "service": settings.PROJECT_NAME,
            "database": "unavailable",
        }) from error

    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "timestamp": datetime.utcnow().isoformat(),
        "database": "connected",
        "gemini": "configured" if settings.GEMINI_API_KEY.strip() else "not_configured",
    }
