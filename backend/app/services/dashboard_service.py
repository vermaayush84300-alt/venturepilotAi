from typing import List
from sqlalchemy.orm import Session
from backend.app.models.project import Project, ProjectActivity
from backend.app.schemas.dashboard import DashboardOverview, ActivityListResponse
from backend.app.schemas.project import ProjectResponse, ProjectActivityResponse

class DashboardService:
    @staticmethod
    def get_overview(db: Session, user_id: str) -> DashboardOverview:
        projects = db.query(Project).filter(Project.user_id == user_id).order_by(Project.updated_at.desc()).all()
        
        total_startups = len(projects)
        active_projects = sum(1 for p in projects if p.status == "Active")
        completed_projects = sum(1 for p in projects if p.status == "Completed" or p.progress == 100)
        startup_ideas = sum(1 for p in projects if p.startup_stage.lower() == "idea")
        
        stage_breakdown = {}
        industry_breakdown = {}
        for p in projects:
            stage_breakdown[p.startup_stage] = stage_breakdown.get(p.startup_stage, 0) + 1
            industry_breakdown[p.industry] = industry_breakdown.get(p.industry, 0) + 1
            
        recent = projects[:5]
        
        return DashboardOverview(
            total_startups=total_startups,
            active_projects=active_projects,
            completed_projects=completed_projects,
            startup_ideas=startup_ideas,
            stage_breakdown=stage_breakdown,
            industry_breakdown=industry_breakdown,
            recent_projects=[ProjectResponse.model_validate(p) for p in recent]
        )

    @staticmethod
    def get_activities(db: Session, user_id: str, limit: int = 15) -> ActivityListResponse:
        # Join project activity with project to only get activities of user's projects
        activities = (
            db.query(ProjectActivity)
            .join(Project, ProjectActivity.project_id == Project.id)
            .filter(Project.user_id == user_id)
            .order_by(ProjectActivity.created_at.desc())
            .limit(limit)
            .all()
        )
        
        return ActivityListResponse(
            activities=[ProjectActivityResponse.model_validate(a) for a in activities],
            total=len(activities)
        )
