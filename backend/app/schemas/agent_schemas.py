from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, List, Dict, Any
from enum import Enum

class AgentType(str, Enum):
    MARKET_RESEARCH = "market_research"
    COMPETITOR_ANALYSIS = "competitor_analysis"
    BUSINESS_MODEL = "business_model"
    FINANCIAL_MODEL = "financial_model"
    RISK_ASSESSMENT = "risk_assessment"
    CUSTOMER_VALIDATION = "customer_validation"
    PITCH_DECK = "pitch_deck"
    ROADMAP_EXECUTION = "roadmap_execution"

class JobStatus(str, Enum):
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"

class AgentStatus(BaseModel):
    agent_id: str
    agent_name: str
    agent_type: AgentType
    status: JobStatus = JobStatus.PENDING
    progress_percent: int = Field(default=0, ge=0, le=100)
    current_step: Optional[str] = None
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    error_message: Optional[str] = None

class AgentResult(BaseModel):
    agent_id: str
    agent_type: AgentType
    title: str
    summary: str
    key_insights: List[str] = []
    data: Dict[str, Any] = {}
    recommendations: List[str] = []
    confidence_score: float = Field(default=0.9, ge=0.0, le=1.0)
    generated_at: datetime = Field(default_factory=datetime.utcnow)

class AnalysisJob(BaseModel):
    job_id: str
    project_id: str
    status: JobStatus = JobStatus.PENDING
    created_at: datetime = Field(default_factory=datetime.utcnow)
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    agents: List[AgentStatus] = []
    results: Dict[str, AgentResult] = {}
    phase: int = 1

class StartupAnalysisResponse(BaseModel):
    project_id: str
    job_id: Optional[str] = None
    is_ready_for_analysis: bool = True
    active_job: Optional[AnalysisJob] = None
    preview_message: str = "Your startup is ready for AI multi-agent intelligence analysis. Phase 2 orchestration connects Gemini 1.5 Pro and LangGraph to run 8 specialized agents in parallel."
    supported_agents: List[Dict[str, str]] = [
        {"id": "market_research", "name": "Market Research Agent", "role": "Analyzes TAM/SAM/SOM, market growth, and macro trends"},
        {"id": "competitor_analysis", "name": "Competitor Analyst Agent", "role": "Maps direct/indirect competitors and competitive advantages"},
        {"id": "business_model", "name": "Business Strategist Agent", "role": "Architects revenue streams, pricing, and unit economics"},
        {"id": "financial_model", "name": "Financial Modeler Agent", "role": "Projects 3-year P&L, burn rate, and runway forecasts"},
        {"id": "risk_assessment", "name": "Risk Assessor Agent", "role": "Evaluates regulatory, technical, and market risks with mitigations"},
        {"id": "customer_validation", "name": "Customer Validator Agent", "role": "Simulates ICP personas, pain points, and willingness to pay"},
        {"id": "pitch_deck", "name": "Pitch Deck Architect Agent", "role": "Generates 10-slide venture-ready investment narrative"},
        {"id": "roadmap_execution", "name": "Roadmap Planner Agent", "role": "Constructs sprint-by-sprint execution milestones"}
    ]
