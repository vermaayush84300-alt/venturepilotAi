import json
import io
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status, Response
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from backend.app.database.session import get_db
from backend.app.models.user import User
from backend.app.models.project import Project
from backend.app.models.analysis import AnalysisRun, AgentRun
from backend.app.models.intelligence import ProjectArtifact, ChatMessage
from backend.app.api.v1.auth import get_current_user
from backend.app.services.gemini_service import GeminiAPIException, MissingApiKeyException, gemini_service

router = APIRouter(prefix="/intelligence", tags=["Intelligence Phase 3"])

class ArtifactSaveRequest(BaseModel):
    artifact_type: str # business_model, financial_sim, risk_assessment, validation, roadmap
    data: dict

class ChatSendRequest(BaseModel):
    message: str

class FinancialCalcRequest(BaseModel):
    product_price: float = Field(gt=0)
    expected_customers: int = Field(ge=0)
    conversion_rate: float = Field(ge=0, le=100)
    monthly_expenses: float = Field(ge=0)
    initial_investment: float = Field(ge=0)
    growth_rate: float = Field(ge=0, le=100)
    monthly_acquisition_spend: float = Field(default=0, ge=0)
    variable_cost_per_customer: float = Field(default=0, ge=0)
    customer_lifetime_months: int = Field(default=12, ge=1, le=120)

@router.get("/{project_id}/data")
def get_intelligence_data(
    project_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    project = db.query(Project).filter(Project.id == project_id, Project.user_id == current_user.id).first()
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
    project = db.query(Project).filter(Project.id == project_id, Project.user_id == current_user.id).first()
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
    project = db.query(Project).filter(Project.id == project_id, Project.user_id == current_user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Deterministic planning math. Growth is an explicit founder input; costs
    # stay flat because the form does not collect an expense growth assumption.
    monthly_rev = sim.product_price * sim.expected_customers * (sim.conversion_rate / 100.0)
    monthly_new_customers = sim.expected_customers * sim.conversion_rate / 100.0
    growth_multiplier = 1 + (sim.growth_rate / 100.0)
    projections = []
    cumulative_cash = -sim.initial_investment
    operating_break_even_month = -1
    capital_payback_month = -1

    for m in range(1, 13):
        rev = round(monthly_rev * (growth_multiplier ** (m - 1)), 2)
        exp = round(sim.monthly_expenses + monthly_new_customers * sim.variable_cost_per_customer, 2)
        net = round(rev - exp, 2)
        cumulative_cash = round(cumulative_cash + net, 2)
        if operating_break_even_month < 0 and rev >= exp:
            operating_break_even_month = m
        if capital_payback_month < 0 and cumulative_cash >= 0:
            capital_payback_month = m
        projections.append({
            "month": f"M{m}",
            "revenue": rev,
            "expenses": exp,
            "net_profit": net,
            "cumulative_cash": cumulative_cash
        })

    annual_rev = round(sum(row["revenue"] for row in projections), 2)
    annual_costs = round(sum(row["expenses"] for row in projections), 2)
    operating_profit = round(annual_rev - annual_costs, 2)
    operating_margin = (operating_profit / annual_rev * 100) if annual_rev > 0 else 0.0
    contribution_per_customer = sim.product_price - sim.variable_cost_per_customer
    gross_margin = contribution_per_customer / sim.product_price * 100.0
    cac = sim.monthly_acquisition_spend / monthly_new_customers if monthly_new_customers > 0 else None
    ltv = contribution_per_customer * sim.customer_lifetime_months
    ltv_cac_ratio = ltv / cac if cac and cac > 0 else None
    cac_payback_months = cac / contribution_per_customer if cac is not None and contribution_per_customer > 0 else None

    def scenario_revenue(attainment: float) -> float:
        return round(sum(
            monthly_rev * attainment * (growth_multiplier ** month)
            for month in range(12)
        ), 2)

    scenario_values = {
        name: {
            "annual_revenue": scenario_revenue(attainment),
            "annual_expenses": round((sim.monthly_expenses + monthly_new_customers * attainment * sim.variable_cost_per_customer) * 12, 2),
        }
        for name, attainment in (("conservative", 0.7), ("base", 1.0), ("optimistic", 1.4))
    }

    return {
        "monthly_revenue": round(monthly_rev, 2),
        "currency": project.currency,
        "annual_revenue": round(annual_rev, 2),
        "annual_expenses": round(annual_costs, 2),
        "operating_profit": operating_profit,
        "operating_margin_percent": round(operating_margin, 1),
        "monthly_new_customers": round(monthly_new_customers, 2),
        "customer_acquisition_cost": round(cac, 2) if cac is not None else None,
        "customer_lifetime_value": round(ltv, 2),
        "ltv_to_cac_ratio": round(ltv_cac_ratio, 2) if ltv_cac_ratio is not None else None,
        "gross_margin_percent": round(gross_margin, 1),
        "contribution_margin_per_customer": round(contribution_per_customer, 2),
        "cac_payback_months": round(cac_payback_months, 1) if cac_payback_months is not None else None,
        "breakeven_months": operating_break_even_month,
        "payback_months": capital_payback_month,
        "scenario_basis": "Revenue attainment sensitivities of 70%, 100%, and 140% of entered customers and conversion; costs remain flat and monthly growth follows the entered assumption.",
        "twelve_month_forecast": projections,
        "scenarios": {
            "conservative": {
                "annual_revenue": scenario_values["conservative"]["annual_revenue"],
                "annual_profit": round(scenario_values["conservative"]["annual_revenue"] - scenario_values["conservative"]["annual_expenses"], 2),
                "annual_expenses": scenario_values["conservative"]["annual_expenses"],
            },
            "base": {
                "annual_revenue": round(annual_rev, 2),
                "annual_profit": operating_profit,
                "annual_expenses": annual_costs,
            },
            "optimistic": {
                "annual_revenue": scenario_values["optimistic"]["annual_revenue"],
                "annual_profit": round(scenario_values["optimistic"]["annual_revenue"] - scenario_values["optimistic"]["annual_expenses"], 2),
                "annual_expenses": scenario_values["optimistic"]["annual_expenses"],
            }
        }
    }

@router.get("/{project_id}/chat")
def get_chat_history(
    project_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    project = db.query(Project).filter(Project.id == project_id, Project.user_id == current_user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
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
    project = db.query(Project).filter(Project.id == project_id, Project.user_id == current_user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Generate AI assistant answer
    prompt = f"""You are the StartupPilot AI Startup Intelligence Assistant.
You are helping the founder with their startup:
Name: {project.startup_name}
Idea: {project.startup_idea}
Industry: {project.industry}
Target Audience: {project.target_audience}
Country: {project.country}

The founder asks:
"{req.message}"

Provide a concise, practical, high-value startup advisory response with bullet points, actionable tips, or strategic suggestions. Keep response professional, structured and under 150 words."""

    try:
        ai_reply = gemini_service.generate_text(prompt)
    except MissingApiKeyException as error:
        raise HTTPException(status_code=503, detail="Gemini is not configured on this server.") from error
    except GeminiAPIException as error:
        raise HTTPException(status_code=error.status_code, detail={"code": error.kind, "message": str(error)}) from error

    user_msg = ChatMessage(project_id=project_id, sender="user", message=req.message)
    db.add(user_msg)
    assistant_msg = ChatMessage(project_id=project_id, sender="assistant", message=ai_reply)
    db.add(assistant_msg)
    db.commit()
    db.refresh(assistant_msg)

    return {
        "reply": ai_reply,
        "message_id": assistant_msg.id
    }
