from typing import Optional
from fastapi import APIRouter, Depends, Header
from sqlalchemy.orm import Session
from backend.app.database.session import get_db
from backend.app.core.config import settings
from backend.app.schemas.dashboard import DashboardOverview, ActivityListResponse
from backend.app.services.dashboard_service import DashboardService

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

def get_current_user_id(x_user_id: Optional[str] = Header(None)) -> str:
    return x_user_id or settings.DEFAULT_USER_ID

@router.get("/overview", response_model=DashboardOverview)
def get_dashboard_overview(
    db: Session = Depends(get_db),
    user_id: str = Depends(get_current_user_id)
):
    return DashboardService.get_overview(db, user_id=user_id)

@router.get("/activity", response_model=ActivityListResponse)
def get_dashboard_activity(
    limit: int = 15,
    db: Session = Depends(get_db),
    user_id: str = Depends(get_current_user_id)
):
    return DashboardService.get_activities(db, user_id=user_id, limit=limit)
