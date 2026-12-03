import json
from typing import Dict, Any
from backend.app.schemas.agent_outputs import ExecutionOutput
from backend.app.services.gemini_service import GeminiService
from backend.app.services.demo_data import FARMCONNECT_DEMO_RESULTS

class ProjectExecutionAgent:
    AGENT_NAME = "execution_roadmap"

    @staticmethod
    async def run(
        context: Dict[str, Any],
        business_model: Dict[str, Any] = None,
        validation_intel: Dict[str, Any] = None,
        is_demo: bool = False
    ) -> Dict[str, Any]:
        if is_demo:
            return FARMCONNECT_DEMO_RESULTS["execution_roadmap"]

        name = context.get("startup_name", "Startup")
        idea = context.get("startup_idea", "")
        industry = context.get("industry", "Technology")
        stage = context.get("startup_stage", "Idea")

        prompt = f"""
You are the Project Execution Agent for VenturePilot AI.
Convert the strategy for '{name}' into an actionable 90-day execution roadmap.

Startup: {name}
Industry: {industry}
Core Solution: {idea}
Current Maturity Stage: {stage}

Construct a 90-day sprint plan strictly organized into these 5 chronological milestone blocks:
1. Days 1–15: Problem Validation & Customer Discovery
2. Days 16–30: MVP Planning & Architecture Specification
3. Days 31–60: Core MVP Development & Alpha Testing
4. Days 61–75: Closed Beta Launch & Product Refinement
5. Days 76–90: Public Launch & Traction Scaling

For each milestone, provide 2-3 specific deliverables.
For tasks, generate 6-8 concrete, prioritized engineering and go-to-market tickets with clear dependencies, durations, and suggested roles.

Return a valid JSON object matching this schema:
{{
  "roadmap_title": "{name} — 90-Day MVP Execution Sprint Blueprint",
  "duration_days": 90,
  "milestones": [
    {{
      "days_range": "Days 1–15",
      "title": "Problem Validation & Discovery",
      "description": "Milestone objective",
      "deliverables": ["Deliverable 1", "Deliverable 2"]
    }}
  ],
  "tasks": [
    {{
      "title": "Task Title",
      "description": "Specific action item",
      "priority": "Critical or High or Medium",
      "estimated_duration": "e.g. 5 Days",
      "dependencies": [],
      "milestone": "Days 1–15",
      "suggested_role": "Founder or Lead Engineer or Designer"
    }}
  ],
  "success_metrics": [
    "Quantified 90-day success benchmark 1",
    "Quantified 90-day success benchmark 2"
  ]
}}
"""
        result = await GeminiService.generate_structured(
            prompt=prompt,
            response_model=ExecutionOutput,
            system_instruction="You are a startup technical agile lead and operations manager. Respond ONLY with raw valid JSON."
        )
        return result.model_dump()
