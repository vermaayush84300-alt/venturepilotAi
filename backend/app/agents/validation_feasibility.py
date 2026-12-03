import json
from typing import Dict, Any
from backend.app.schemas.agent_outputs import ValidationOutput
from backend.app.services.gemini_service import GeminiService
from backend.app.services.demo_data import FARMCONNECT_DEMO_RESULTS

class ValidationFeasibilityAgent:
    AGENT_NAME = "validation_analysis"

    @staticmethod
    async def run(
        context: Dict[str, Any],
        market_intel: Dict[str, Any] = None,
        risk_intel: Dict[str, Any] = None,
        is_demo: bool = False
    ) -> Dict[str, Any]:
        if is_demo:
            return FARMCONNECT_DEMO_RESULTS["validation_analysis"]

        name = context.get("startup_name", "Startup")
        idea = context.get("startup_idea", "")
        audience = context.get("target_audience", "Users")
        industry = context.get("industry", "Technology")

        prompt = f"""
You are the Customer Validation & Feasibility Agent for VenturePilot AI.
Evaluate how feasible the following startup concept is, and architect an evidence-gathering validation kit:

Startup: {name}
Industry: {industry}
Core Proposition: {idea}
Target Customer Archetype: {audience}

Generate:
- Feasibility summary across Market, Technical, and Financial dimensions.
- Concrete strengths and structural weaknesses.
- 3 critical unsupported assumptions to test.
- 3 exact discovery interview questions for ideal customers.
- 2 structured low-cost MVP experiments (e.g. Concierge test, landing page waitlist, prototype demo) with duration, estimated cost, and quantitative success metrics.
- Overarching milestone success metrics.

Important: Never claim actual customer validation has occurred without real user field data. Frame everything as an empirical test blueprint.

Return a valid JSON object matching this schema:
{{
  "feasibility_summary": "Comprehensive 2-3 paragraph objective feasibility assessment.",
  "problem_solution_fit": "Analysis of pain-point urgency vs. proposed solution convenience",
  "market_feasibility": "Market timing and adoption dynamics",
  "technical_feasibility": "Engineering complexity and dependencies",
  "financial_feasibility": "Margin sustainability and capital requirements",
  "strengths": ["Key Strength 1", "Strength 2"],
  "weaknesses": ["Key Vulnerability 1", "Weakness 2"],
  "assumptions_to_test": [
    {{"assumption": "Critical unverified assumption", "priority": "Critical or High"}}
  ],
  "customer_interview_questions": [
    {{"target": "Customer Role", "question": "Non-leading open-ended discovery question"}}
  ],
  "mvp_experiments": [
    {{"name": "Experiment Name", "description": "What to execute", "duration": "e.g. 2 Weeks", "cost": "$300", "success_metric": "Quantified target threshold"}}
  ],
  "success_metrics": [
    "Metric 1 (e.g. 40% conversion on waitlist)",
    "Metric 2"
  ]
}}
"""
        result = await GeminiService.generate_structured(
            prompt=prompt,
            response_model=ValidationOutput,
            system_instruction="You are a customer discovery and Lean Startup advisor. Respond ONLY with raw valid JSON."
        )
        return result.model_dump()
