from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional

# --- AGENT 1: MARKET RESEARCH ---
class MarketResearchOutput(BaseModel):
    market_overview: str = Field(..., description="High-level summary of market size, drivers, and readiness")
    industry: str
    target_segments: List[Dict[str, Any]] = Field(default_factory=list)
    customer_pain_points: List[Dict[str, Any]] = Field(default_factory=list)
    market_trends: List[Dict[str, Any]] = Field(default_factory=list)
    tam: Dict[str, Any] = Field(default_factory=dict, description="Total Addressable Market details and estimate")
    sam: Dict[str, Any] = Field(default_factory=dict, description="Serviceable Addressable Market")
    som: Dict[str, Any] = Field(default_factory=dict, description="Serviceable Obtainable Market")
    opportunities: List[str] = Field(default_factory=list)
    challenges: List[str] = Field(default_factory=list)
    sources: List[Dict[str, Any]] = Field(default_factory=list)

# --- AGENT 2: COMPETITOR INTELLIGENCE ---
class CompetitorOutput(BaseModel):
    competitor_overview: str
    direct_competitors: List[Dict[str, Any]] = Field(default_factory=list)
    indirect_competitors: List[Dict[str, Any]] = Field(default_factory=list)
    comparison: List[Dict[str, Any]] = Field(default_factory=list)
    competitive_strengths: List[str] = Field(default_factory=list)
    market_gaps: List[str] = Field(default_factory=list)
    differentiation_strategy: List[str] = Field(default_factory=list)
    sources: List[Dict[str, Any]] = Field(default_factory=list)

# --- AGENT 3: BUSINESS MODEL ---
class BusinessModelOutput(BaseModel):
    business_model_type: str
    value_proposition: str
    customer_segments: List[str] = Field(default_factory=list)
    channels: List[str] = Field(default_factory=list)
    customer_relationships: List[str] = Field(default_factory=list)
    revenue_streams: List[Dict[str, Any]] = Field(default_factory=list)
    key_resources: List[str] = Field(default_factory=list)
    key_activities: List[str] = Field(default_factory=list)
    key_partners: List[str] = Field(default_factory=list)
    cost_structure: List[Dict[str, Any]] = Field(default_factory=list)
    pricing_strategy: List[Dict[str, Any]] = Field(default_factory=list)
    assumptions: List[str] = Field(default_factory=list)

# --- AGENT 4: FINANCIAL INTELLIGENCE ---
class FinancialOutput(BaseModel):
    currency: str = "USD"
    initial_investment: float = 0.0
    monthly_expenses: float = 0.0
    revenue_assumptions: Dict[str, Any] = Field(default_factory=dict)
    scenarios: Dict[str, Dict[str, Any]] = Field(default_factory=dict)
    break_even: Dict[str, Any] = Field(default_factory=dict)
    financial_risks: List[str] = Field(default_factory=list)
    assumptions: List[str] = Field(default_factory=list)

# --- AGENT 5: RISK ANALYSIS ---
class RiskOutput(BaseModel):
    overall_risk_level: str = "Medium"
    risks: List[Dict[str, Any]] = Field(default_factory=list)
    high_priority_risks: List[Dict[str, Any]] = Field(default_factory=list)
    mitigation_strategy: List[str] = Field(default_factory=list)

# --- AGENT 6: VALIDATION & FEASIBILITY ---
class ValidationOutput(BaseModel):
    feasibility_summary: str
    problem_solution_fit: str
    market_feasibility: str
    technical_feasibility: str
    financial_feasibility: str
    strengths: List[str] = Field(default_factory=list)
    weaknesses: List[str] = Field(default_factory=list)
    assumptions_to_test: List[Dict[str, Any]] = Field(default_factory=list)
    customer_interview_questions: List[Dict[str, Any]] = Field(default_factory=list)
    mvp_experiments: List[Dict[str, Any]] = Field(default_factory=list)
    success_metrics: List[str] = Field(default_factory=list)

# --- AGENT 7: INVESTOR PITCH ---
class PitchSlide(BaseModel):
    slide_number: int
    title: str
    key_points: List[str] = Field(default_factory=list)
    visual_suggestion: str = ""

class PitchOutput(BaseModel):
    deck_title: str
    slides: List[PitchSlide] = Field(default_factory=list)

# --- AGENT 8: PROJECT EXECUTION ---
class ExecutionMilestone(BaseModel):
    days_range: str
    title: str
    description: str
    deliverables: List[str] = Field(default_factory=list)

class ExecutionTask(BaseModel):
    title: str
    description: str
    priority: str = "Medium"
    estimated_duration: str
    dependencies: List[str] = Field(default_factory=list)
    milestone: str
    suggested_role: str

class ExecutionOutput(BaseModel):
    roadmap_title: str
    duration_days: int = 90
    milestones: List[ExecutionMilestone] = Field(default_factory=list)
    tasks: List[ExecutionTask] = Field(default_factory=list)
    success_metrics: List[str] = Field(default_factory=list)
