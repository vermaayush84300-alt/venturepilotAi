"""
Base Agent Interface for VenturePilot AI Phase 2.
Designed for seamless integration with Gemini API and LangGraph.
"""
from abc import ABC, abstractmethod
from typing import Dict, Any
from backend.app.schemas.agent_schemas import AgentType, AgentResult, AgentStatus, JobStatus

class BaseVentureAgent(ABC):
    def __init__(self, agent_type: AgentType, name: str, description: str):
        self.agent_type = agent_type
        self.name = name
        self.description = description

    @abstractmethod
    async def analyze(self, project_data: Dict[str, Any]) -> AgentResult:
        """
        Executes agent intelligence task.
        In Phase 2, this will call Gemini 1.5 Pro with structured function calling / Pydantic outputs.
        """
        raise NotImplementedError("Phase 2 implementation pending.")

    def get_status(self) -> AgentStatus:
        return AgentStatus(
            agent_id=str(self.agent_type.value),
            agent_name=self.name,
            agent_type=self.agent_type,
            status=JobStatus.PENDING,
            progress_percent=0
        )
