import json
from typing import Dict, Any
from backend.app.schemas.agent_outputs import RiskOutput
from backend.app.services.gemini_service import GeminiService
from backend.app.services.demo_data import FARMCONNECT_DEMO_RESULTS

class RiskAnalysisAgent:
    AGENT_NAME = "risk_analysis"

    @staticmethod
    async def run(
        context: Dict[str, Any],
        financial_intel: Dict[str, Any] = None,
        market_intel: Dict[str, Any] = None,
        is_demo: bool = False
    ) -> Dict[str, Any]:
        if is_demo:
            return FARMCONNECT_DEMO_RESULTS["risk_analysis"]

        name = context.get("startup_name", "Startup")
        idea = context.get("startup_idea", "")
        industry = context.get("industry", "Technology")
        country = context.get("country", "Global")

        prompt = f"""
You are the Risk Assessor Agent for VenturePilot AI.
Conduct a rigorous pre-mortem risk assessment across Market, Technical, Operational, Financial, Legal/Regulatory, and Security categories for:

Startup: {name}
Industry: {industry}
Core Solution: {idea}
Target Geography: {country}

For each risk:
- Rate Likelihood on a scale of 1 to 5 (integer).
- Rate Impact on a scale of 1 to 5 (integer).
- Calculate Risk Score = Likelihood * Impact.
- Set Severity: "Low" (1-6), "Medium" (7-14), "High" (15-20), "Critical" (21-25).
- Provide a concrete, actionable mitigation strategy and suggested owner role.

Return a valid JSON object matching this schema:
{{
  "overall_risk_level": "Medium-High or Medium or High",
  "risks": [
    {{
      "description": "Risk description",
      "category": "Market or Technical or Operational or Financial or Legal & Regulatory or Security & Privacy",
      "likelihood": 4,
      "impact": 4,
      "risk_score": 16,
      "severity": "High",
      "mitigation": "Tactical preventive mitigation",
      "suggested_owner": "CTO or COO or Founder"
    }}
  ],
  "high_priority_risks": [
    {{"risk": "Top critical risk", "score": 16, "action": "Immediate preventative countermeasure"}}
  ],
  "mitigation_strategy": [
    "Overarching strategic principle 1",
    "Overarching strategic principle 2"
  ]
}}
"""
        result = await GeminiService.generate_structured(
            prompt=prompt,
            response_model=RiskOutput,
            system_instruction="You are a startup risk management and governance officer. Calculate scores accurately. Respond ONLY with raw valid JSON."
        )

        output_dict = result.model_dump()
        # Enforce exact Python calculation for risk scores
        for r in output_dict.get("risks", []):
            lh = int(r.get("likelihood", 3))
            imp = int(r.get("impact", 3))
            score = lh * imp
            r["likelihood"] = lh
            r["impact"] = imp
            r["risk_score"] = score
            if score >= 20:
                r["severity"] = "Critical"
            elif score >= 12:
                r["severity"] = "High"
            elif score >= 6:
                r["severity"] = "Medium"
            else:
                r["severity"] = "Low"

        return output_dict
