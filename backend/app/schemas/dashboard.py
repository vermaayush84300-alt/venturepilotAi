from pydantic import BaseModel
from typing import List, Dict
from backend.app.schemas.project import ProjectResponse, ProjectActivityResponse

class DashboardOverview(BaseModel):
    total_startups: int
    active_projects: int
    completed_projects: int
    startup_ideas: int
    stage_breakdown: Dict[str, int]
    industry_breakdown: Dict[str, int]
    recent_projects: List[ProjectResponse]

class ActivityListResponse(BaseModel):
    activities: List[ProjectActivityResponse]
    total: int
