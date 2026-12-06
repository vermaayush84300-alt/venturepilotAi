import json
import uuid
import asyncio
from datetime import datetime
from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks, Request
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from backend.app.api.v1.auth import get_current_user
from backend.app.database.session import get_db, SessionLocal
from backend.app.models.project import Project
from backend.app.models.user import User
from backend.app.models.analysis import AnalysisRun, AgentRun, ResearchSource
from backend.app.orchestrator.state import VentureState
from backend.app.orchestrator.event_stream import event_manager
from backend.app.orchestrator.multi_agent_graph import venture_orchestrator_graph
from backend.app.services.demo_data import FARMCONNECT_DEMO_RESULTS, DEMO_STARTUP
from backend.app.services.gemini_service import gemini_service

router = APIRouter(tags=["Analysis"])

def get_current_user_id(current_user: User = Depends(get_current_user)) -> str:
    return str(current_user.id)

ALL_AGENTS = [
    "market_research",
    "competitor_analysis",
    "business_model",
    "financial_analysis",
    "risk_analysis",
    "validation_analysis",
    "pitch_outline",
    "execution_roadmap"
]

async def _execute_graph_in_background(analysis_id: str, initial_state: VentureState):
    """Executes the compiled LangGraph workflow asynchronously."""
    try:
        await venture_orchestrator_graph.ainvoke(initial_state)
    except Exception as e:
        print(f"[Orchestrator Fatal Exception]: {e}")
        db = SessionLocal()
        try:
            ar = db.query(AnalysisRun).filter(AnalysisRun.id == analysis_id).first()
            if ar:
                ar.status = "failed"
                ar.error_message = str(e)
                ar.completed_at = datetime.utcnow()
                db.commit()
            await event_manager.emit(analysis_id, "orchestrator", "failed", ar.progress if ar else 0, f"Workflow failed: {str(e)}")
        finally:
            db.close()


@router.post("/projects/{project_id}/analysis")
def start_project_analysis(
    project_id: str,
    background_tasks: BackgroundTasks,
    demo: bool = False,
    db: Session = Depends(get_db),
    user_id: str = Depends(get_current_user_id)
):
    project = db.query(Project).filter(Project.id == project_id, Project.user_id == user_id).first()
    if not project:
        raise HTTPException(status_code=404, detail=f"Project with ID '{project_id}' not found.")

    if not demo and not gemini_service.is_configured():
        raise HTTPException(
            status_code=503,
            detail="Live analysis needs a Gemini API key. Set GEMINI_API_KEY in backend/.env, restart the backend, and try again.",
        )

    # Check for active running analysis
    active_run = db.query(AnalysisRun).filter(
        AnalysisRun.project_id == project_id,
        AnalysisRun.status == "running"
    ).first()
    if active_run:
        return {
            "analysis_id": active_run.id,
            "project_id": project_id,
            "status": "running",
            "mode": active_run.mode,
            "message": "An analysis job is already currently running for this project."
        }

    analysis_id = str(uuid.uuid4())
    mode = "demo" if demo else "live"

    # Create AnalysisRun
    analysis_run = AnalysisRun(
        id=analysis_id,
        project_id=project_id,
        status="running",
        mode=mode,
        progress=5,
        started_at=datetime.utcnow()
    )
    db.add(analysis_run)

    # Initialize 8 AgentRun records as 'waiting'
    for agent_name in ALL_AGENTS:
        agent_run = AgentRun(
            id=str(uuid.uuid4()),
            analysis_id=analysis_id,
            agent_name=agent_name,
            status="waiting"
        )
        db.add(agent_run)

    db.commit()

    # Formulate initial state
    context_data = {
        "startup_name": project.startup_name,
        "startup_idea": project.startup_idea,
        "industry": project.industry,
        "target_audience": project.target_audience,
        "country": project.country,
        "available_budget": project.available_budget,
        "currency": project.currency,
        "startup_stage": project.startup_stage,
        "business_type": project.business_type
    }

    initial_state: VentureState = {
        "analysis_id": analysis_id,
        "project_id": project_id,
        "is_demo": demo,
        "startup_context": context_data,
        "requested_agents": ALL_AGENTS,
        "agent_statuses": {ag: "waiting" for ag in ALL_AGENTS},
        "market_research": None,
        "competitor_analysis": None,
        "business_model": None,
        "financial_analysis": None,
        "risk_analysis": None,
        "validation_analysis": None,
        "pitch_outline": None,
        "execution_roadmap": None,
        "research_sources": [],
        "errors": [],
        "overall_status": "running",
        "progress_percentage": 5,
        "started_at": datetime.utcnow().isoformat(),
        "completed_at": None
    }

    # Queue background LangGraph execution
    background_tasks.add_task(_execute_graph_in_background, analysis_id, initial_state)

    return {
        "analysis_id": analysis_id,
        "project_id": project_id,
        "status": "running",
        "mode": mode,
        "message": f"Successfully launched {mode.upper()} multi-agent analysis."
    }


@router.get("/projects/{project_id}/analysis/latest")
def get_latest_project_analysis(
    project_id: str,
    db: Session = Depends(get_db),
    user_id: str = Depends(get_current_user_id)
):
    project = db.query(Project).filter(Project.id == project_id, Project.user_id == user_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found.")

    latest = db.query(AnalysisRun).filter(
        AnalysisRun.project_id == project_id
    ).order_by(AnalysisRun.created_at.desc()).first()

    if not latest:
        return {"analysis_id": None, "status": "none"}

    return {
        "analysis_id": latest.id,
        "project_id": project_id,
        "status": latest.status,
        "mode": latest.mode,
        "progress": latest.progress,
        "started_at": latest.started_at,
        "completed_at": latest.completed_at,
        "error_message": latest.error_message
    }


@router.get("/analysis/{analysis_id}/status")
def get_analysis_status(
    analysis_id: str,
    db: Session = Depends(get_db)
):
    run = db.query(AnalysisRun).filter(AnalysisRun.id == analysis_id).first()
    if not run:
        raise HTTPException(status_code=404, detail=f"Analysis '{analysis_id}' not found.")

    return {
        "analysis_id": run.id,
        "project_id": run.project_id,
        "status": run.status,
        "mode": run.mode,
        "progress": run.progress,
        "started_at": run.started_at,
        "completed_at": run.completed_at,
        "error_message": run.error_message
    }


@router.get("/analysis/{analysis_id}/agents")
def get_analysis_agents(
    analysis_id: str,
    db: Session = Depends(get_db)
):
    agent_runs = db.query(AgentRun).filter(AgentRun.analysis_id == analysis_id).all()
    results = {}
    for ar in agent_runs:
        results[ar.agent_name] = {
            "status": ar.status,
            "started_at": ar.started_at,
            "completed_at": ar.completed_at,
            "has_output": bool(ar.output_data),
            "error_message": ar.error_message
        }
    return results


@router.get("/analysis/{analysis_id}/results")
def get_analysis_results(
    analysis_id: str,
    db: Session = Depends(get_db)
):
    run = db.query(AnalysisRun).filter(AnalysisRun.id == analysis_id).first()
    if not run:
        raise HTTPException(status_code=404, detail=f"Analysis '{analysis_id}' not found.")

    agent_runs = db.query(AgentRun).filter(AgentRun.analysis_id == analysis_id).all()
    results = {}
    for ar in agent_runs:
        if ar.output_data:
            try:
                results[ar.agent_name] = json.loads(ar.output_data)
            except Exception:
                results[ar.agent_name] = ar.output_data

    sources = db.query(ResearchSource).filter(ResearchSource.analysis_id == analysis_id).all()
    sources_list = [
        {
            "id": s.id,
            "agent_name": s.agent_name,
            "title": s.title,
            "url": s.url,
            "description": s.description,
            "retrieved_at": s.retrieved_at.isoformat() if s.retrieved_at else None
        }
        for s in sources
    ]

    return {
        "analysis_id": run.id,
        "project_id": run.project_id,
        "status": run.status,
        "mode": run.mode,
        "progress": run.progress,
        "results": results,
        "sources": sources_list
    }


@router.get("/analysis/{analysis_id}/stream")
async def stream_analysis_events(analysis_id: str, request: Request):
    """Server-Sent Events (SSE) streaming endpoint for live agent updates."""
    queue = event_manager.subscribe(analysis_id)

    async def event_generator():
        try:
            while True:
                if await request.is_disconnected():
                    break
                try:
                    event = await asyncio.wait_for(queue.get(), timeout=20.0)
                    yield f"data: {json.dumps(event)}\n\n"
                    # If whole analysis finished or failed, send final ping
                    if event.get("agent_name") == "orchestrator" and event.get("status") in ("completed", "partial", "failed"):
                        yield f"event: complete\ndata: {json.dumps(event)}\n\n"
                        break
                except asyncio.TimeoutError:
                    # Keep-alive heartbeat
                    yield ": ping\n\n"
        finally:
            event_manager.unsubscribe(analysis_id, queue)

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )


@router.post("/analysis/{analysis_id}/retry/{agent_name}")
async def retry_single_agent(
    analysis_id: str,
    agent_name: str,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    run = db.query(AnalysisRun).filter(AnalysisRun.id == analysis_id).first()
    if not run:
        raise HTTPException(status_code=404, detail="Analysis run not found.")

    agent_run = db.query(AgentRun).filter(
        AgentRun.analysis_id == analysis_id,
        AgentRun.agent_name == agent_name
    ).first()
    if not agent_run:
        raise HTTPException(status_code=404, detail=f"Agent '{agent_name}' not found.")

    agent_run.status = "waiting"
    agent_run.error_message = None
    db.commit()
    run.status = "running"
    run.error_message = None
    run.completed_at = None
    db.commit()

    await event_manager.emit(analysis_id, agent_name, "waiting", run.progress, f"Retrying agent '{agent_name}'...")

    # Restart workflow in background
    project = db.query(Project).filter(Project.id == run.project_id).first()
    if project:
        context_data = {
            "startup_name": project.startup_name,
            "startup_idea": project.startup_idea,
            "industry": project.industry,
            "target_audience": project.target_audience,
            "country": project.country,
            "available_budget": project.available_budget,
            "currency": project.currency,
            "startup_stage": project.startup_stage,
            "business_type": project.business_type
        }
        state: VentureState = {
            "analysis_id": analysis_id,
            "project_id": project.id,
            "is_demo": (run.mode == "demo"),
            "startup_context": context_data,
            "requested_agents": [agent_name],
            "agent_statuses": {agent_name: "waiting"},
            "market_research": None,
            "competitor_analysis": None,
            "business_model": None,
            "financial_analysis": None,
            "risk_analysis": None,
            "validation_analysis": None,
            "pitch_outline": None,
            "execution_roadmap": None,
            "research_sources": [],
            "errors": [],
            "overall_status": "running",
            "progress_percentage": run.progress,
            "started_at": datetime.utcnow().isoformat(),
            "completed_at": None
        }
        background_tasks.add_task(_execute_graph_in_background, analysis_id, state)

    return {"message": f"Retry started for agent {agent_name}", "analysis_id": analysis_id}
