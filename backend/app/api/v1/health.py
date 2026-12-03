from fastapi import APIRouter
from datetime import datetime

router = APIRouter()

@router.get("/health", tags=["Health"])
def health_check():
    return {
        "status": "healthy",
        "service": "VenturePilot AI Backend",
        "timestamp": datetime.utcnow().isoformat(),
        "phase": 1,
        "database": "connected"
    }
