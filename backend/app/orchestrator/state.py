import operator
from typing import TypedDict, List, Dict, Any, Optional, Annotated

def merge_dict(a: Optional[Dict[str, Any]], b: Optional[Dict[str, Any]]) -> Dict[str, Any]:
    res = dict(a or {})
    res.update(b or {})
    return res

def max_int(a: Optional[int], b: Optional[int]) -> int:
    return max(a or 0, b or 0)

class VentureState(TypedDict):
    analysis_id: str
    project_id: str
    is_demo: bool
    startup_context: Dict[str, Any]
    requested_agents: List[str]
    agent_statuses: Annotated[Dict[str, str], merge_dict]  # agent_name -> waiting | running | completed | partial | failed
    market_research: Optional[Dict[str, Any]]
    competitor_analysis: Optional[Dict[str, Any]]
    business_model: Optional[Dict[str, Any]]
    financial_analysis: Optional[Dict[str, Any]]
    risk_analysis: Optional[Dict[str, Any]]
    validation_analysis: Optional[Dict[str, Any]]
    pitch_outline: Optional[Dict[str, Any]]
    execution_roadmap: Optional[Dict[str, Any]]
    research_sources: Annotated[List[Dict[str, Any]], operator.add]
    errors: Annotated[List[Dict[str, Any]], operator.add]
    overall_status: str  # "pending", "running", "completed", "failed"
    progress_percentage: Annotated[int, max_int]
    started_at: Optional[str]
    completed_at: Optional[str]
