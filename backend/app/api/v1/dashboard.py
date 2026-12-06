from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.app.api.v1.auth import get_current_user
from backend.app.database.session import get_db
from backend.app.models.user import User
from backend.app.schemas.dashboard import DashboardOverview, ActivityListResponse
from backend.app.services.dashboard_service import DashboardService

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

def get_current_user_id(current_user: User = Depends(get_current_user)) -> str:
    return str(current_user.id)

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
