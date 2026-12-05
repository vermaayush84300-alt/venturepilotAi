import json
import asyncio
from datetime import datetime
from typing import Dict, Any
from backend.app.orchestrator.state import VentureState
from backend.app.orchestrator.event_stream import event_manager
from backend.app.database.session import SessionLocal
from backend.app.models.analysis import AnalysisRun, AgentRun, ResearchSource
from backend.app.agents.market_research import MarketResearchAgent
from backend.app.agents.competitor_intelligence import CompetitorIntelligenceAgent
from backend.app.agents.business_model import BusinessModelAgent
from backend.app.agents.financial_intelligence import FinancialIntelligenceAgent
from backend.app.agents.risk_analysis import RiskAnalysisAgent
from backend.app.agents.validation_feasibility import ValidationFeasibilityAgent
from backend.app.agents.investor_pitch import InvestorPitchAgent
from backend.app.agents.project_execution import ProjectExecutionAgent

# Helper DB update function
def _update_agent_run_db(
    analysis_id: str,
    agent_name: str,
    status: str,
    output_data: Any = None,
    error_message: str = None
):
    db = SessionLocal()
    try:
        agent_run = db.query(AgentRun).filter(
            AgentRun.analysis_id == analysis_id,
            AgentRun.agent_name == agent_name
        ).first()

        if not agent_run:
            agent_run = AgentRun(
                analysis_id=analysis_id,
                agent_name=agent_name,
                status=status,
                started_at=datetime.utcnow()
            )
            db.add(agent_run)

        agent_run.status = status
        if output_data is not None:
            agent_run.output_data = json.dumps(output_data)
        if error_message:
            agent_run.error_message = error_message
        if status in ("completed", "partial", "failed"):
            agent_run.completed_at = datetime.utcnow()

        db.commit()
    except Exception as e:
        print(f"[DB Error in _update_agent_run_db]: {e}")
        db.rollback()
    finally:
        db.close()

def _save_sources_db(analysis_id: str, agent_name: str, sources: list):
    if not sources:
        return
    db = SessionLocal()
    try:
        for s in sources:
            source_url = str(s.get("url", "")).strip()
            if not source_url.startswith(("https://", "http://")):
                continue
            source_record = ResearchSource(
                analysis_id=analysis_id,
                agent_name=agent_name,
                title=s.get("title", "Research Source")[:250],
                url=source_url[:490],
                description=s.get("description", "")
            )
            db.add(source_record)
        db.commit()
    except Exception as e:
        print(f"[DB Error in _save_sources_db]: {e}")
        db.rollback()
    finally:
        db.close()

def _update_analysis_status_db(analysis_id: str, status: str, progress: int, error_msg: str = None):
    db = SessionLocal()
    try:
        analysis = db.query(AnalysisRun).filter(AnalysisRun.id == analysis_id).first()
        if analysis:
            analysis.status = status
            analysis.progress = progress
            if error_msg:
                analysis.error_message = error_msg
            if status == "running" and not analysis.started_at:
                analysis.started_at = datetime.utcnow()
            elif status in ("completed", "partial", "failed"):
                analysis.completed_at = datetime.utcnow()
            db.commit()
    except Exception as e:
        print(f"[DB Error in _update_analysis_status_db]: {e}")
        db.rollback()
    finally:
        db.close()


# --- LANGGRAPH NODE IMPLEMENTATIONS ---

async def context_analyzer_node(state: VentureState) -> Dict[str, Any]:
    aid = state["analysis_id"]
    await event_manager.emit(aid, "context_analyzer", "running", 10, "Startup Context Analyzer initialized. Validating venture parameters...")
    _update_analysis_status_db(aid, "running", 10)
    await event_manager.emit(aid, "orchestrator", "running", 15, "Orchestrator task planner activated. Spawning parallel Market and Competitor intelligence agents...")
    return {
        "overall_status": "running",
        "progress_percentage": 15
    }

async def market_research_node(state: VentureState) -> Dict[str, Any]:
    aid = state["analysis_id"]
    is_demo = state.get("is_demo", False)
    _update_agent_run_db(aid, "market_research", "running")
    await event_manager.emit(aid, "market_research", "running", 20, "Market Research Agent started. Querying industry trends, TAM/SAM/SOM benchmarks...")

    try:
        result, sources = await MarketResearchAgent.run(state["startup_context"], is_demo=is_demo)
        result_status = "partial" if result.get("research_status") == "partial" else "completed"
        _update_agent_run_db(aid, "market_research", result_status, output_data=result)
        _save_sources_db(aid, "market_research", sources)
        await event_manager.emit(aid, "market_research", result_status, 30, result.get("research_message") or "Market research completed with source-backed findings.")
        
        return {
            "market_research": result,
            "research_sources": sources,
            "agent_statuses": {"market_research": result_status},
            "progress_percentage": 30
        }
    except Exception as e:
        err_msg = str(e)
        _update_agent_run_db(aid, "market_research", "failed", error_message=err_msg)
        await event_manager.emit(aid, "market_research", "failed", 25, f"Market Research Agent encountered an issue: {err_msg}")
        return {"agent_statuses": {"market_research": "failed"}}

async def competitor_intelligence_node(state: VentureState) -> Dict[str, Any]:
    aid = state["analysis_id"]
    is_demo = state.get("is_demo", False)
    _update_agent_run_db(aid, "competitor_analysis", "running")
    await event_manager.emit(aid, "competitor_analysis", "running", 25, "Competitor Intelligence Agent started. Analyzing competitor products, pricing, and moats...")

    try:
        result, sources = await CompetitorIntelligenceAgent.run(state["startup_context"], state.get("market_research"), is_demo=is_demo)
        result_status = "partial" if result.get("research_status") == "partial" else "completed"
        _update_agent_run_db(aid, "competitor_analysis", result_status, output_data=result)
        _save_sources_db(aid, "competitor_analysis", sources)
        await event_manager.emit(aid, "competitor_analysis", result_status, 35, result.get("research_message") or "Competitor intelligence completed with source-backed findings.")

        return {
            "competitor_analysis": result,
            "research_sources": sources,
            "agent_statuses": {"competitor_analysis": result_status},
            "progress_percentage": 35
        }
    except Exception as e:
        err_msg = str(e)
        _update_agent_run_db(aid, "competitor_analysis", "failed", error_message=err_msg)
        await event_manager.emit(aid, "competitor_analysis", "failed", 30, f"Competitor Agent error: {err_msg}")
        return {"agent_statuses": {"competitor_analysis": "failed"}}

async def business_model_node(state: VentureState) -> Dict[str, Any]:
    aid = state["analysis_id"]
    is_demo = state.get("is_demo", False)
    _update_agent_run_db(aid, "business_model", "running")
    await event_manager.emit(aid, "business_model", "running", 45, "Business Strategist Agent started. Synthesizing value proposition and revenue channels...")

    try:
        result = await BusinessModelAgent.run(
            state["startup_context"],
            state.get("market_research"),
            state.get("competitor_analysis"),
            is_demo=is_demo
        )
        _update_agent_run_db(aid, "business_model", "completed", output_data=result)
        await event_manager.emit(aid, "business_model", "completed", 50, "Business model canvas and monetization streams established.")
        statuses = dict(state.get("agent_statuses", {}))
        statuses["business_model"] = "completed"
        return {
            "business_model": result,
            "agent_statuses": statuses,
            "progress_percentage": 50
        }
    except Exception as e:
        err_msg = str(e)
        _update_agent_run_db(aid, "business_model", "failed", error_message=err_msg)
        await event_manager.emit(aid, "business_model", "failed", 45, f"Business Model Agent error: {err_msg}")
        statuses = dict(state.get("agent_statuses", {}))
        statuses["business_model"] = "failed"
        return {"agent_statuses": statuses}

async def financial_intelligence_node(state: VentureState) -> Dict[str, Any]:
    aid = state["analysis_id"]
    is_demo = state.get("is_demo", False)
    _update_agent_run_db(aid, "financial_analysis", "running")
    await event_manager.emit(aid, "financial_analysis", "running", 60, "Financial Intelligence Agent started. Executing Python numerical financial models and 3-tier scenarios...")

    try:
        result = await FinancialIntelligenceAgent.run(
            state["startup_context"],
            state.get("business_model"),
            is_demo=is_demo
        )
        _update_agent_run_db(aid, "financial_analysis", "completed", output_data=result)
        await event_manager.emit(aid, "financial_analysis", "completed", 65, "Financial projections calculated: Break-even target and 36-month pro-forma ready.")
        statuses = dict(state.get("agent_statuses", {}))
        statuses["financial_analysis"] = "completed"
        return {
            "financial_analysis": result,
            "agent_statuses": statuses,
            "progress_percentage": 65
        }
    except Exception as e:
        err_msg = str(e)
        _update_agent_run_db(aid, "financial_analysis", "failed", error_message=err_msg)
        await event_manager.emit(aid, "financial_analysis", "failed", 60, f"Financial Agent error: {err_msg}")
        statuses = dict(state.get("agent_statuses", {}))
        statuses["financial_analysis"] = "failed"
        return {"agent_statuses": statuses}

async def risk_analysis_node(state: VentureState) -> Dict[str, Any]:
    aid = state["analysis_id"]
    is_demo = state.get("is_demo", False)
    _update_agent_run_db(aid, "risk_analysis", "running")
    await event_manager.emit(aid, "risk_analysis", "running", 70, "Risk Assessor Agent started. Evaluating pre-mortem failure modes and scoring risk severity...")

    try:
        result = await RiskAnalysisAgent.run(
            state["startup_context"],
            state.get("financial_analysis"),
            state.get("market_research"),
            is_demo=is_demo
        )
        _update_agent_run_db(aid, "risk_analysis", "completed", output_data=result)
        await event_manager.emit(aid, "risk_analysis", "completed", 75, "Risk analysis matrix completed with prioritized safeguards.")
        statuses = dict(state.get("agent_statuses", {}))
        statuses["risk_analysis"] = "completed"
        return {
            "risk_analysis": result,
            "agent_statuses": statuses,
            "progress_percentage": 75
        }
    except Exception as e:
        err_msg = str(e)
        _update_agent_run_db(aid, "risk_analysis", "failed", error_message=err_msg)
        await event_manager.emit(aid, "risk_analysis", "failed", 70, f"Risk Agent error: {err_msg}")
        statuses = dict(state.get("agent_statuses", {}))
        statuses["risk_analysis"] = "failed"
        return {"agent_statuses": statuses}

async def validation_feasibility_node(state: VentureState) -> Dict[str, Any]:
    aid = state["analysis_id"]
    is_demo = state.get("is_demo", False)
    _update_agent_run_db(aid, "validation_analysis", "running")
    await event_manager.emit(aid, "validation_analysis", "running", 80, "Validation & Feasibility Agent started. Constructing customer discovery questions and MVP experiments...")

    try:
        result = await ValidationFeasibilityAgent.run(
            state["startup_context"],
            state.get("market_research"),
            state.get("risk_analysis"),
            is_demo=is_demo
        )
        _update_agent_run_db(aid, "validation_analysis", "completed", output_data=result)
        await event_manager.emit(aid, "validation_analysis", "completed", 85, "Validation kit established. Assumptions and interview questionnaires generated.")
        statuses = dict(state.get("agent_statuses", {}))
        statuses["validation_analysis"] = "completed"
        return {
            "validation_analysis": result,
            "agent_statuses": statuses,
            "progress_percentage": 85
        }
    except Exception as e:
        err_msg = str(e)
        _update_agent_run_db(aid, "validation_analysis", "failed", error_message=err_msg)
        await event_manager.emit(aid, "validation_analysis", "failed", 80, f"Validation Agent error: {err_msg}")
        statuses = dict(state.get("agent_statuses", {}))
        statuses["validation_analysis"] = "failed"
        return {"agent_statuses": statuses}

async def investor_pitch_node(state: VentureState) -> Dict[str, Any]:
    aid = state["analysis_id"]
    is_demo = state.get("is_demo", False)
    _update_agent_run_db(aid, "pitch_outline", "running")
    await event_manager.emit(aid, "pitch_outline", "running", 88, "Pitch Deck Architect Agent started. Assembling 12-slide venture narrative outline...")

    try:
        result = await InvestorPitchAgent.run(
            state["startup_context"],
            state.get("market_research"),
            state.get("competitor_analysis"),
            state.get("business_model"),
            state.get("financial_analysis"),
            state.get("validation_analysis"),
            is_demo=is_demo
        )
        _update_agent_run_db(aid, "pitch_outline", "completed", output_data=result)
        await event_manager.emit(aid, "pitch_outline", "completed", 92, "12-slide pitch deck narrative outline completed.")
        return {
            "pitch_outline": result,
            "agent_statuses": {"pitch_outline": "completed"},
            "progress_percentage": 92
        }
    except Exception as e:
        err_msg = str(e)
        _update_agent_run_db(aid, "pitch_outline", "failed", error_message=err_msg)
        await event_manager.emit(aid, "pitch_outline", "failed", 88, f"Pitch Agent error: {err_msg}")
        return {"agent_statuses": {"pitch_outline": "failed"}}

async def project_execution_node(state: VentureState) -> Dict[str, Any]:
    aid = state["analysis_id"]
    is_demo = state.get("is_demo", False)
    _update_agent_run_db(aid, "execution_roadmap", "running")
    await event_manager.emit(aid, "execution_roadmap", "running", 90, "Roadmap Planner Agent started. Constructing 90-day sprint backlog and milestones...")

    try:
        result = await ProjectExecutionAgent.run(
            state["startup_context"],
            state.get("business_model"),
            state.get("validation_analysis"),
            is_demo=is_demo
        )
        _update_agent_run_db(aid, "execution_roadmap", "completed", output_data=result)
        await event_manager.emit(aid, "execution_roadmap", "completed", 96, "90-day milestone sprint roadmap generated.")
        return {
            "execution_roadmap": result,
            "agent_statuses": {"execution_roadmap": "completed"},
            "progress_percentage": 96
        }
    except Exception as e:
        err_msg = str(e)
        _update_agent_run_db(aid, "execution_roadmap", "failed", error_message=err_msg)
        await event_manager.emit(aid, "execution_roadmap", "failed", 90, f"Execution Agent error: {err_msg}")
        return {"agent_statuses": {"execution_roadmap": "failed"}}

async def final_report_node(state: VentureState) -> Dict[str, Any]:
    aid = state["analysis_id"]
    now_str = datetime.utcnow().isoformat()
    db = SessionLocal()
    try:
        all_runs = db.query(AgentRun).filter(AgentRun.analysis_id == aid).all()
        incomplete = [run.agent_name for run in all_runs if run.status != "completed"]
        failed = [run.agent_name for run in all_runs if run.status == "failed"]
    finally:
        db.close()
    final_status = "completed" if not incomplete else "failed" if len(failed) == len(all_runs) else "partial"
    error_msg = f"Some agents need attention: {', '.join(incomplete)}" if incomplete else None
    _update_analysis_status_db(aid, final_status, 100, error_msg)
    message = "Analysis finished with agents needing attention: " + ", ".join(incomplete) if incomplete else "All requested startup analysis agents completed."
    await event_manager.emit(aid, "orchestrator", final_status, 100, message)
    return {
        "overall_status": final_status,
        "progress_percentage": 100,
        "completed_at": now_str,
        "errors": [{"agents": failed}] if failed else [],
    }


class VentureOrchestrator:
    """Small typed Python workflow runner with explicit dependencies and fan-out."""

    @staticmethod
    def _merge(state: VentureState, result: Dict[str, Any]) -> None:
        for key, value in result.items():
            if key == "agent_statuses":
                state.setdefault("agent_statuses", {}).update(value or {})
            elif key == "research_sources":
                state.setdefault("research_sources", []).extend(value or [])
            elif key == "errors":
                state.setdefault("errors", []).extend(value or [])
            else:
                state[key] = value

    async def _run(self, node, state: VentureState, agent_name: str | None = None) -> None:
        try:
            self._merge(state, await node(state))
        except Exception as error:
            # A task-level exception is isolated so later independent work can finish.
            if agent_name:
                _update_agent_run_db(state["analysis_id"], agent_name, "failed", error_message="Agent execution failed.")
                state.setdefault("agent_statuses", {})[agent_name] = "failed"
            state.setdefault("errors", []).append({"agent": agent_name or "orchestrator", "message": str(error)})

    async def ainvoke(self, initial_state: VentureState) -> VentureState:
        state = dict(initial_state)
        state["agent_statuses"] = dict(initial_state.get("agent_statuses", {}))
        state["research_sources"] = list(initial_state.get("research_sources", []))
        state["errors"] = list(initial_state.get("errors", []))

        requested = set(state.get("requested_agents", []))
        if requested != {"market_research", "competitor_analysis", "business_model", "financial_analysis", "risk_analysis", "validation_analysis", "pitch_outline", "execution_roadmap"}:
            db = SessionLocal()
            try:
                previous = db.query(AgentRun).filter(AgentRun.analysis_id == state["analysis_id"]).all()
                result_keys = {
                    "market_research": "market_research", "competitor_analysis": "competitor_analysis",
                    "business_model": "business_model", "financial_analysis": "financial_analysis",
                    "risk_analysis": "risk_analysis", "validation_analysis": "validation_analysis",
                    "pitch_outline": "pitch_outline", "execution_roadmap": "execution_roadmap",
                }
                for record in previous:
                    if record.output_data and record.agent_name in result_keys:
                        try:
                            state[result_keys[record.agent_name]] = json.loads(record.output_data)
                        except (TypeError, json.JSONDecodeError):
                            continue
            finally:
                db.close()
        else:
            await self._run(context_analyzer_node, state)
        # These two agents have no dependency on each other's output.
        parallel_initial = []
        if "market_research" in requested:
            parallel_initial.append(self._run(market_research_node, state, "market_research"))
        if "competitor_analysis" in requested:
            parallel_initial.append(self._run(competitor_intelligence_node, state, "competitor_analysis"))
        if parallel_initial:
            await asyncio.gather(*parallel_initial)
        for node, name in (
            (business_model_node, "business_model"),
            (financial_intelligence_node, "financial_analysis"),
            (risk_analysis_node, "risk_analysis"),
            (validation_feasibility_node, "validation_analysis"),
        ):
            if name in requested:
                await self._run(node, state, name)
        parallel_final = []
        if "pitch_outline" in requested:
            parallel_final.append(self._run(investor_pitch_node, state, "pitch_outline"))
        if "execution_roadmap" in requested:
            parallel_final.append(self._run(project_execution_node, state, "execution_roadmap"))
        if parallel_final:
            await asyncio.gather(*parallel_final)
        await self._run(final_report_node, state)
        return state


venture_orchestrator_graph = VentureOrchestrator()
