from typing import List, Optional
from fastapi import APIRouter, Depends, Header, status
from sqlalchemy.orm import Session
from backend.app.database.session import get_db
from backend.app.core.config import settings
from backend.app.schemas.project import ProjectCreate, ProjectUpdate, ProjectResponse
from backend.app.schemas.agent_schemas import StartupAnalysisResponse
from backend.app.services.project_service import ProjectService

router = APIRouter(prefix="/projects", tags=["Projects"])

def get_current_user_id(x_user_id: Optional[str] = Header(None)) -> str:
    """Returns authenticated or demo user ID."""
    return x_user_id or settings.DEFAULT_USER_ID

@router.get("", response_model=List[ProjectResponse])
def get_all_projects(
    db: Session = Depends(get_db),
    user_id: str = Depends(get_current_user_id)
):
    return ProjectService.get_projects(db, user_id=user_id)

@router.post("", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
def create_project(
    project_in: ProjectCreate,
    db: Session = Depends(get_db),
    user_id: str = Depends(get_current_user_id)
):
    return ProjectService.create_project(db, project_in, user_id=user_id)

@router.get("/{project_id}", response_model=ProjectResponse)
def get_project(
    project_id: str,
    db: Session = Depends(get_db),
    user_id: str = Depends(get_current_user_id)
):
    return ProjectService.get_project_by_id(db, project_id, user_id=user_id)

@router.put("/{project_id}", response_model=ProjectResponse)
def update_project(
    project_id: str,
    project_in: ProjectUpdate,
    db: Session = Depends(get_db),
    user_id: str = Depends(get_current_user_id)
):
    return ProjectService.update_project(db, project_id, project_in, user_id=user_id)

@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(
    project_id: str,
    db: Session = Depends(get_db),
    user_id: str = Depends(get_current_user_id)
):
    ProjectService.delete_project(db, project_id, user_id=user_id)
    return None

@router.post("/{project_id}/duplicate", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
def duplicate_project(
    project_id: str,
    db: Session = Depends(get_db),
    user_id: str = Depends(get_current_user_id)
):
    return ProjectService.duplicate_project(db, project_id, user_id=user_id)

@router.get("/{project_id}/analysis-preview", response_model=StartupAnalysisResponse)
def get_analysis_preview(
    project_id: str,
    db: Session = Depends(get_db),
    user_id: str = Depends(get_current_user_id)
):
    # Verify project exists
    ProjectService.get_project_by_id(db, project_id, user_id=user_id)
    return StartupAnalysisResponse(project_id=project_id)
