from typing import List, Optional
from datetime import datetime
import uuid
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from backend.app.models.project import Project, ProjectActivity
from backend.app.models.analysis import AnalysisRun, AgentRun, ResearchSource
from backend.app.models.intelligence import ProjectArtifact, ChatMessage
from backend.app.models.phase4 import (
    StartupHealthAssessment, Competitor, CompetitorAnnouncement,
    SWOTAssessment, TOWSStrategy, RoadmapTask, PitchPracticeSession,
    PitchPracticeQA, KnowledgeDocument
)
from backend.app.schemas.project import ProjectCreate, ProjectUpdate

class ProjectService:
    @staticmethod
    def get_projects(db: Session, user_id: str) -> List[Project]:
        return db.query(Project).filter(Project.user_id == user_id).order_by(Project.updated_at.desc()).all()

    @staticmethod
    def get_project_by_id(db: Session, project_id: str, user_id: str) -> Project:
        project = db.query(Project).filter(Project.id == project_id).first()
        if not project:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Project with ID {project_id} not found"
            )
        return project

    @staticmethod
    def create_project(db: Session, project_in: ProjectCreate, user_id: str) -> Project:
        project_id = str(uuid.uuid4())
        project = Project(
            id=project_id,
            user_id=user_id,
            startup_name=project_in.startup_name.strip(),
            startup_idea=project_in.startup_idea.strip(),
            industry=project_in.industry,
            target_audience=project_in.target_audience.strip(),
            country=project_in.country.strip(),
            available_budget=project_in.available_budget,
            currency=project_in.currency,
            startup_stage=project_in.startup_stage,
            business_type=project_in.business_type,
            status="Active",
            progress=10,
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow()
        )
        db.add(project)
        
        activity = ProjectActivity(
            id=str(uuid.uuid4()),
            project_id=project_id,
            action="PROJECT_CREATED",
            description=f"Created project '{project.startup_name}' in {project.industry}",
            created_at=datetime.utcnow()
        )
        db.add(activity)
        
        db.commit()
        db.refresh(project)
        return project

    @staticmethod
    def update_project(db: Session, project_id: str, project_in: ProjectUpdate, user_id: str) -> Project:
        project = ProjectService.get_project_by_id(db, project_id, user_id)
        
        update_data = project_in.model_dump(exclude_unset=True)
        changes = []
        
        for field, value in update_data.items():
            old_val = getattr(project, field)
            if old_val != value:
                setattr(project, field, value)
                changes.append(f"{field.replace('_', ' ').capitalize()} updated")

        project.updated_at = datetime.utcnow()
        
        if changes:
            activity = ProjectActivity(
                id=str(uuid.uuid4()),
                project_id=project.id,
                action="PROJECT_UPDATED",
                description="; ".join(changes),
                created_at=datetime.utcnow()
            )
            db.add(activity)

        db.commit()
        db.refresh(project)
        return project

    @staticmethod
    def delete_project(db: Session, project_id: str, user_id: str) -> None:
        project = ProjectService.get_project_by_id(db, project_id, user_id)
        
        # Explicitly clean up all child references to avoid SQLite NOT NULL / foreign key constraints
        try:
            # 1. Analysis runs & their children
            analysis_runs = db.query(AnalysisRun).filter(AnalysisRun.project_id == project_id).all()
            for ar in analysis_runs:
                db.query(AgentRun).filter(AgentRun.analysis_id == ar.id).delete(synchronize_session=False)
                db.query(ResearchSource).filter(ResearchSource.analysis_id == ar.id).delete(synchronize_session=False)
            db.query(AnalysisRun).filter(AnalysisRun.project_id == project_id).delete(synchronize_session=False)

            # 2. Intelligence artifacts & chats
            db.query(ProjectArtifact).filter(ProjectArtifact.project_id == project_id).delete(synchronize_session=False)
            db.query(ChatMessage).filter(ChatMessage.project_id == project_id).delete(synchronize_session=False)

            # 3. Phase 4 models
            db.query(StartupHealthAssessment).filter(StartupHealthAssessment.project_id == project_id).delete(synchronize_session=False)
            db.query(CompetitorAnnouncement).filter(CompetitorAnnouncement.project_id == project_id).delete(synchronize_session=False)
            db.query(Competitor).filter(Competitor.project_id == project_id).delete(synchronize_session=False)
            db.query(SWOTAssessment).filter(SWOTAssessment.project_id == project_id).delete(synchronize_session=False)
            db.query(TOWSStrategy).filter(TOWSStrategy.project_id == project_id).delete(synchronize_session=False)
            db.query(RoadmapTask).filter(RoadmapTask.project_id == project_id).delete(synchronize_session=False)

            pitch_sessions = db.query(PitchPracticeSession).filter(PitchPracticeSession.project_id == project_id).all()
            for ps in pitch_sessions:
                db.query(PitchPracticeQA).filter(PitchPracticeQA.session_id == ps.id).delete(synchronize_session=False)
            db.query(PitchPracticeSession).filter(PitchPracticeSession.project_id == project_id).delete(synchronize_session=False)

            db.query(KnowledgeDocument).filter(KnowledgeDocument.project_id == project_id).delete(synchronize_session=False)
            db.query(ProjectActivity).filter(ProjectActivity.project_id == project_id).delete(synchronize_session=False)

            # 4. Finally delete the project itself
            db.delete(project)
            db.commit()
        except Exception:
            db.rollback()
            raise

    @staticmethod
    def duplicate_project(db: Session, project_id: str, user_id: str) -> Project:
        original = ProjectService.get_project_by_id(db, project_id, user_id)
        new_id = str(uuid.uuid4())
        
        duplicated_project = Project(
            id=new_id,
            user_id=user_id,
            startup_name=f"{original.startup_name} (Copy)",
            startup_idea=original.startup_idea,
            industry=original.industry,
            target_audience=original.target_audience,
            country=original.country,
            available_budget=original.available_budget,
            currency=original.currency,
            startup_stage=original.startup_stage,
            business_type=original.business_type,
            status=original.status,
            progress=original.progress,
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow()
        )
        db.add(duplicated_project)
        
        activity = ProjectActivity(
            id=str(uuid.uuid4()),
            project_id=new_id,
            action="PROJECT_DUPLICATED",
            description=f"Duplicated from '{original.startup_name}'",
            created_at=datetime.utcnow()
        )
        db.add(activity)
        
        db.commit()
        db.refresh(duplicated_project)
        return duplicated_project
