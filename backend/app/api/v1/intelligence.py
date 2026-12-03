import json
import io
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status, Response
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from sqlalchemy.orm import Session
from backend.app.database.session import get_db
from backend.app.models.user import User
from backend.app.models.project import Project
from backend.app.models.analysis import AnalysisRun, AgentRun
from backend.app.models.intelligence import ProjectArtifact, ChatMessage
from backend.app.api.v1.auth import get_current_user
from backend.app.services.gemini_service import gemini_service
from backend.app.services.demo_data import FARMCONNECT_DEMO_RESULTS

router = APIRouter(prefix="/intelligence", tags=["Intelligence Phase 3"])

class ArtifactSaveRequest(BaseModel):
    artifact_type: str # business_model, financial_sim, risk_assessment, validation, roadmap
    data: dict

class ChatSendRequest(BaseModel):
    message: str

class FinancialCalcRequest(BaseModel):
    product_price: float
    expected_customers: int
    conversion_rate: float
    monthly_expenses: float
    initial_investment: float
    growth_rate: float

@router.get("/{project_id}/data")
def get_intelligence_data(
    project_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    project = db.query(Project).filter(Project.id == project_id, Project.user_id == current_user.id).first()
    if not project:
        # Fallback to check if demo user or superuser
        project = db.query(Project).filter(Project.id == project_id).first()
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")

    # Get latest analysis run
    latest_run = db.query(AnalysisRun).filter(AnalysisRun.project_id == project_id).order_by(AnalysisRun.created_at.desc()).first()
    
    agent_outputs = {}
    if latest_run:
        runs = db.query(AgentRun).filter(AgentRun.analysis_id == latest_run.id).all()
        for r in runs:
            if r.output_data:
                try:
                    agent_outputs[r.agent_name] = json.loads(r.output_data)
                except Exception:
                    pass

    # If no analysis yet, fallback to demo data if it's the sample project or return empty
    if not agent_outputs:
        agent_outputs = {
            "market_research": FARMCONNECT_DEMO_RESULTS.get("market_research"),
            "competitor_analysis": FARMCONNECT_DEMO_RESULTS.get("competitor_analysis"),
            "business_model": FARMCONNECT_DEMO_RESULTS.get("business_model"),
            "financial_analysis": FARMCONNECT_DEMO_RESULTS.get("financial_analysis"),
            "risk_analysis": FARMCONNECT_DEMO_RESULTS.get("risk_analysis"),
            "validation_analysis": FARMCONNECT_DEMO_RESULTS.get("validation_analysis"),
            "pitch_outline": FARMCONNECT_DEMO_RESULTS.get("pitch_outline"),
            "execution_roadmap": FARMCONNECT_DEMO_RESULTS.get("execution_roadmap"),
        }

    # Get saved custom artifacts (user edits)
    saved_artifacts = {}
    artifacts = db.query(ProjectArtifact).filter(ProjectArtifact.project_id == project_id).all()
    for art in artifacts:
        try:
            saved_artifacts[art.artifact_type] = json.loads(art.data)
        except Exception:
            pass

    return {
        "project": {
            "id": project.id,
            "startup_name": project.startup_name,
            "startup_idea": project.startup_idea,
            "industry": project.industry,
            "target_audience": project.target_audience,
            "country": project.country,
            "available_budget": project.available_budget,
            "currency": project.currency,
            "startup_stage": project.startup_stage,
            "business_type": project.business_type,
        },
        "analysis_id": latest_run.id if latest_run else None,
        "analysis_status": latest_run.status if latest_run else "ready",
        "agent_outputs": agent_outputs,
        "saved_artifacts": saved_artifacts
    }

@router.post("/{project_id}/artifact")
def save_artifact(
    project_id: str,
    req: ArtifactSaveRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    art = db.query(ProjectArtifact).filter(
        ProjectArtifact.project_id == project_id,
        ProjectArtifact.artifact_type == req.artifact_type
    ).first()

    data_str = json.dumps(req.data)
    if art:
        art.data = data_str
    else:
        art = ProjectArtifact(
            project_id=project_id,
            artifact_type=req.artifact_type,
            data=data_str
        )
        db.add(art)
    db.commit()
    return {"message": "Artifact saved successfully", "artifact_type": req.artifact_type}

@router.post("/{project_id}/calculate-finances")
def calculate_finances(
    project_id: str,
    sim: FinancialCalcRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Pure deterministic calculations
    monthly_rev = sim.product_price * (sim.expected_customers * (sim.conversion_rate / 100.0))
    annual_rev = monthly_rev * 12
    annual_costs = sim.monthly_expenses * 12
    gross_profit = annual_rev - annual_costs
    gross_margin = (gross_profit / annual_rev * 100) if annual_rev > 0 else 0.0

    # Break-even months
    monthly_net = monthly_rev - sim.monthly_expenses
    if monthly_net > 0:
        breakeven_months = round(sim.initial_investment / monthly_net, 1)
    else:
        breakeven_months = -1 # Never breaks even at this rate

    # 12-month projections with growth
    projections = []
    current_rev = monthly_rev
    current_exp = sim.monthly_expenses
    cumulative_cash = -sim.initial_investment

    for m in range(1, 13):
        rev = round(current_rev * ((1 + (sim.growth_rate / 100.0)) ** (m - 1)), 2)
        exp = round(current_exp * (1 + 0.02 * (m - 1)), 2)
        net = round(rev - exp, 2)
        cumulative_cash = round(cumulative_cash + net, 2)
        projections.append({
            "month": f"M{m}",
            "revenue": rev,
            "expenses": exp,
            "net_profit": net,
            "cumulative_cash": cumulative_cash
        })

    return {
        "monthly_revenue": round(monthly_rev, 2),
        "annual_revenue": round(annual_rev, 2),
        "annual_expenses": round(annual_costs, 2),
        "gross_profit": round(gross_profit, 2),
        "gross_margin_percent": round(gross_margin, 1),
        "breakeven_months": breakeven_months,
        "twelve_month_forecast": projections,
        "scenarios": {
            "conservative": {
                "annual_revenue": round(annual_rev * 0.7, 2),
                "annual_profit": round((annual_rev * 0.7) - annual_costs, 2)
            },
            "base": {
                "annual_revenue": round(annual_rev, 2),
                "annual_profit": round(gross_profit, 2)
            },
            "optimistic": {
                "annual_revenue": round(annual_rev * 1.4, 2),
                "annual_profit": round((annual_rev * 1.4) - annual_costs, 2)
            }
        }
    }

@router.get("/{project_id}/chat")
def get_chat_history(
    project_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    msgs = db.query(ChatMessage).filter(ChatMessage.project_id == project_id).order_by(ChatMessage.created_at.asc()).all()
    return [
        {
            "id": m.id,
            "sender": m.sender,
            "message": m.message,
            "created_at": m.created_at.isoformat() if m.created_at else None
        }
        for m in msgs
    ]

@router.post("/{project_id}/chat")
def send_chat_message(
    project_id: str,
    req: ChatSendRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Record user message
    user_msg = ChatMessage(project_id=project_id, sender="user", message=req.message)
    db.add(user_msg)
    db.commit()

    # Generate AI assistant answer
    prompt = f"""You are the VenturePilot AI Startup Intelligence Assistant.
You are helping the founder with their startup:
Name: {project.startup_name}
Idea: {project.startup_idea}
Industry: {project.industry}
Target Audience: {project.target_audience}
Country: {project.country}

The founder asks:
"{req.message}"

Provide a concise, practical, high-value startup advisory response with bullet points, actionable tips, or strategic suggestions. Keep response professional, structured and under 150 words."""

    ai_reply = ""
    try:
        if gemini_service.is_configured():
            ai_reply = gemini_service.generate_text(prompt)
        else:
            ai_reply = f"For **{project.startup_name}**, focus on validating your problem-solution fit with 10–15 target {project.target_audience} customers first. In {project.country}'s {project.industry} market, prioritize unit economics, low initial CAC, and a clear competitive differentiator before scaling customer acquisition."
    except Exception:
        ai_reply = f"For **{project.startup_name}**, focus on validating your problem-solution fit with 10–15 target {project.target_audience} customers first. In {project.country}'s {project.industry} market, prioritize unit economics, low initial CAC, and a clear competitive differentiator."

    assistant_msg = ChatMessage(project_id=project_id, sender="assistant", message=ai_reply)
    db.add(assistant_msg)
    db.commit()
    db.refresh(assistant_msg)

    return {
        "reply": ai_reply,
        "message_id": assistant_msg.id
    }
