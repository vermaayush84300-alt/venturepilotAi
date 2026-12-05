import json
from typing import List, Optional, Literal
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from backend.app.database.session import get_db
from backend.app.models.user import User
from backend.app.models.project import Project
from backend.app.models.phase4 import (
    StartupHealthAssessment,
    Competitor,
    CompetitorAnnouncement,
    SWOTAssessment,
    TOWSStrategy,
    RoadmapTask,
    PitchPracticeSession,
    PitchPracticeQA,
    KnowledgeDocument
)
from backend.app.api.v1.auth import get_current_user
from backend.app.services.gemini_service import gemini_service, GeminiAPIException, MissingApiKeyException

router = APIRouter(prefix="/phase4", tags=["Phase 4 Intelligence"])

# Request models
class HealthAssessmentRequest(BaseModel):
    recalculate: bool = False

class CompetitorCreateRequest(BaseModel):
    name: str
    description: Optional[str] = ""
    website: Optional[str] = ""
    comp_type: str = "Direct"
    pricing_model: str = "Subscription"
    observed_price: str = "Contact Sales"
    strengths: Optional[str] = ""
    weaknesses: Optional[str] = ""
    differentiation: Optional[str] = ""
    position_x: float = 50.0
    position_y: float = 50.0

class TaskCreateRequest(BaseModel):
    title: str
    description: Optional[str] = ""
    priority: str = "Medium"
    status: str = "To Do"
    owner: str = "Founder"
    due_date: Optional[str] = None
    milestone: str = "Phase 1: Discovery"

class TaskStatusUpdateRequest(BaseModel):
    status: str

class PitchAnswerRequest(BaseModel):
    answer: str = Field(min_length=1, max_length=5000)

class PitchEvaluation(BaseModel):
    score: int = Field(ge=0, le=100)
    clarity: Literal["High", "Medium", "Needs More Detail"]
    feedback: str
    evidence_used: List[str]
    missing_evidence: List[str]
    example_stronger_response: str

# 1. Health Assessment API
@router.get("/projects/{project_id}/health")
def get_health_score(project_id: str, db: Session = Depends(get_db)):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    assessment = db.query(StartupHealthAssessment).filter(
        StartupHealthAssessment.project_id == project_id
    ).order_by(StartupHealthAssessment.created_at.desc()).first()

    if not assessment:
        return {
            "assessment_status": "not_assessed",
            "overall_score": None,
            "category_scores": {},
            "strengths": [],
            "weaknesses": [],
            "missing_info": [],
            "recommendations": [],
            "last_assessed": None,
        }

    return {
        "overall_score": assessment.overall_score,
        "category_scores": json.loads(assessment.category_scores),
        "strengths": json.loads(assessment.strengths),
        "weaknesses": json.loads(assessment.weaknesses),
        "missing_info": json.loads(assessment.missing_info),
        "recommendations": json.loads(assessment.recommendations),
        "last_assessed": assessment.created_at.isoformat()
    }

# 2. Competitor Watchtower API
@router.get("/projects/{project_id}/competitors")
def get_competitors(project_id: str, db: Session = Depends(get_db)):
    comps = db.query(Competitor).filter(Competitor.project_id == project_id).all()
    announcements = db.query(CompetitorAnnouncement).filter(CompetitorAnnouncement.project_id == project_id).all()

    return {
        "competitors": [
            {
                "id": c.id,
                "name": c.name,
                "description": c.description,
                "website": c.website,
                "comp_type": c.comp_type,
                "pricing_model": c.pricing_model,
                "observed_price": c.observed_price,
                "strengths": c.strengths,
                "weaknesses": c.weaknesses,
                "differentiation": c.differentiation,
                "position_x": c.position_x,
                "position_y": c.position_y,
            }
            for c in comps
        ],
        "announcements": [
            {
                "id": a.id,
                "competitor_name": a.competitor_name,
                "title": a.title,
                "summary": a.summary,
                "category": a.category,
                "source_url": a.source_url,
                "published_date": a.published_date,
            }
            for a in announcements
        ]
    }

@router.post("/projects/{project_id}/competitors")
def add_competitor(project_id: str, comp_in: CompetitorCreateRequest, db: Session = Depends(get_db)):
    comp = Competitor(
        project_id=project_id,
        name=comp_in.name,
        description=comp_in.description,
        website=comp_in.website,
        comp_type=comp_in.comp_type,
        pricing_model=comp_in.pricing_model,
        observed_price=comp_in.observed_price,
        strengths=comp_in.strengths,
        weaknesses=comp_in.weaknesses,
        differentiation=comp_in.differentiation,
        position_x=comp_in.position_x,
        position_y=comp_in.position_y
    )
    db.add(comp)
    db.commit()
    db.refresh(comp)
    return {"message": "Competitor added", "id": comp.id}

# 3. SWOT & TOWS Strategy API
@router.get("/projects/{project_id}/swot")
def get_swot_matrix(project_id: str, db: Session = Depends(get_db)):
    swot_items = db.query(SWOTAssessment).filter(SWOTAssessment.project_id == project_id).all()
    strategies = db.query(TOWSStrategy).filter(TOWSStrategy.project_id == project_id).all()

    return {
        "swot": {
            "strengths": [s.title for s in swot_items if s.quadrant == "Strengths"],
            "weaknesses": [s.title for s in swot_items if s.quadrant == "Weaknesses"],
            "opportunities": [s.title for s in swot_items if s.quadrant == "Opportunities"],
            "threats": [s.title for s in swot_items if s.quadrant == "Threats"],
        },
        "strategies": [
            {
                "id": st.id,
                "strategy_type": st.strategy_type,
                "title": st.title,
                "recommended_action": st.recommended_action,
                "priority": st.priority,
                "is_converted": st.is_converted
            }
            for st in strategies
        ]
    }

@router.post("/projects/{project_id}/swot/convert/{strategy_id}")
def convert_strategy_to_task(project_id: str, strategy_id: str, db: Session = Depends(get_db)):
    strat = db.query(TOWSStrategy).filter(TOWSStrategy.id == strategy_id, TOWSStrategy.project_id == project_id).first()
    if not strat:
        raise HTTPException(status_code=404, detail="Strategy not found")

    task = RoadmapTask(
        project_id=project_id,
        title=strat.title,
        description=f"Action: {strat.recommended_action} (Derived from {strat.strategy_type} Strategy)",
        status="To Do",
        priority=strat.priority,
        owner="Founder",
        milestone="Phase 1: Strategic Priorities"
    )
    db.add(task)
    strat.is_converted = True
    db.commit()
    return {"message": "Strategy converted to roadmap task", "task_id": task.id}

# 4. Smart Execution Hub API
@router.get("/projects/{project_id}/tasks")
def get_roadmap_tasks(project_id: str, db: Session = Depends(get_db)):
    tasks = db.query(RoadmapTask).filter(RoadmapTask.project_id == project_id).all()
    total = len(tasks)
    completed = len([t for t in tasks if t.status == "Completed"])
    progress = int((completed / total * 100)) if total > 0 else 0

    return {
        "tasks": [
            {
                "id": t.id,
                "title": t.title,
                "description": t.description,
                "status": t.status,
                "priority": t.priority,
                "owner": t.owner,
                "due_date": t.due_date,
                "milestone": t.milestone
            }
            for t in tasks
        ],
        "progress_percent": progress,
        "total_tasks": total,
        "completed_tasks": completed
    }

@router.post("/projects/{project_id}/tasks")
def create_task(project_id: str, req: TaskCreateRequest, db: Session = Depends(get_db)):
    task = RoadmapTask(
        project_id=project_id,
        title=req.title,
        description=req.description,
        status=req.status,
        priority=req.priority,
        owner=req.owner,
        due_date=req.due_date,
        milestone=req.milestone
    )
    db.add(task)
    db.commit()
    db.refresh(task)
    return {"message": "Task created", "id": task.id}

@router.put("/tasks/{task_id}/status")
def update_task_status(task_id: str, req: TaskStatusUpdateRequest, db: Session = Depends(get_db)):
    task = db.query(RoadmapTask).filter(RoadmapTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    task.status = req.status
    db.commit()
    return {"message": "Status updated"}

# 5. Pitch Practice Room API
@router.get("/projects/{project_id}/pitch-practice/questions")
def get_pitch_questions(project_id: str, mode: str = "Critical Investor", db: Session = Depends(get_db)):
    project = db.query(Project).filter(Project.id == project_id).first()
    name = project.startup_name if project else "your startup"

    if mode == "Beginner Investor":
        questions = [
            f"What specific core problem is {name} solving, and who is your most urgent target customer?",
            "How does your product solve this in a way existing options cannot?",
            "What has been your customer validation signal so far?"
        ]
    elif mode == "Technical Investor":
        questions = [
            "Walk me through your technical stack and proprietary machine learning architecture.",
            "How do you handle real-time data ingestion, telemetry latency, and system failover?",
            "What technical defensibility or patentable moats prevent a large cloud provider from replicating your product in 3 months?"
        ]
    else: # Critical Investor
        questions = [
            f"Why will customers choose {name} over existing incumbents, and what is your customer acquisition cost (CAC) payback period?",
            "If your gross margin is 75%, how do you defend against competitors cutting prices by 30%?",
            "What are your two biggest single points of failure over the next 12 months?"
        ]

    return {
        "mode": mode,
        "questions": questions
    }

@router.post("/projects/{project_id}/pitch-practice/evaluate")
async def evaluate_pitch_answer(project_id: str, req: PitchAnswerRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    ans = req.answer.strip()
    if not ans:
        raise HTTPException(status_code=422, detail="Answer cannot be empty.")
    project = db.query(Project).filter(Project.id == project_id, Project.user_id == user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found.")
    if not gemini_service.is_configured():
        raise HTTPException(status_code=503, detail="Gemini is not configured. No pitch score was generated.")
    prompt = f"""Review this founder's answer to an investor pitch question. Score communication quality and completeness only; do not score unsupported business success claims as facts. Ground feedback in the answer. List any claims the founder should verify with evidence. Do not invent example metrics.
Startup context: {project.startup_name}: {project.startup_idea[:1200]}
Investor answer: {ans}
Return score (0-100), clarity, concise feedback, evidence_used, missing_evidence, and an improved response that preserves the founder's actual facts and uses [add verified metric] placeholders where facts are missing."""
    try:
        evaluation = await gemini_service.generate_structured(prompt, PitchEvaluation, retries=0)
    except MissingApiKeyException as error:
        raise HTTPException(status_code=503, detail="Gemini is not configured. No pitch score was generated.") from error
    except GeminiAPIException as error:
        raise HTTPException(status_code=error.status_code, detail=str(error)) from error
    except Exception as error:
        raise HTTPException(status_code=502, detail="The AI evaluation could not be validated. Please retry.") from error
    return {**evaluation.model_dump(), "evaluation_basis": "AI feedback on the submitted answer; not a verified measure of startup viability."}
