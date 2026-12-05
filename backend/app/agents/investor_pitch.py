import json
from typing import Dict, Any
from backend.app.schemas.agent_outputs import PitchOutput
from backend.app.services.gemini_service import GeminiService
from backend.app.services.demo_data import FARMCONNECT_DEMO_RESULTS


class InvestorPitchAgent:
    AGENT_NAME = "pitch_outline"

    @staticmethod
    async def run(
        context: Dict[str, Any],
        market_intel: Dict[str, Any] = None,
        competitor_intel: Dict[str, Any] = None,
        business_model: Dict[str, Any] = None,
        financial_intel: Dict[str, Any] = None,
        validation_intel: Dict[str, Any] = None,
        is_demo: bool = False,
    ) -> Dict[str, Any]:
        if is_demo:
            return FARMCONNECT_DEMO_RESULTS["pitch_outline"]

        name = context.get("startup_name") or "Startup"
        supplied = {
            "startup": context,
            "market_research": market_intel or {},
            "competitor_research": competitor_intel or {},
            "business_model": business_model or {},
            "financial_plan": financial_intel or {},
            "validation": validation_intel or {},
        }
        prompt = f"""
Create a clear, investor-ready pitch deck outline for {name}, using the supplied project and agent data below.
Produce 12 to 20 slides and adapt the sequence to this startup. Omit sections that lack usable input. Preserve supplied figures and units exactly. Mark forecasts as estimates and identify assumptions. Never invent customers, traction, market sizes, competitors, financial outcomes, team credentials, sources, or funding amounts. Include a funding ask only if the founder supplied an amount; otherwise omit it. Include source URLs from the research alongside claims that need evidence. Keep each slide concise and useful to a founder.

Supplied project and agent data (empty fields mean the founder or research did not supply them):
{json.dumps(supplied, ensure_ascii=False, default=str)}

Return JSON matching this schema:
{{
  "deck_title": "{name} — Investor Presentation Deck",
  "slides": [{{
    "slide_number": 1,
    "title": "Slide title",
    "key_points": ["Supported point"],
    "visual_suggestion": "A suitable visual using supplied data"
  }}]
}}
"""
        result = await GeminiService.generate_structured(
            prompt=prompt,
            response_model=PitchOutput,
            system_instruction="You are a careful investor pitch editor. Respond ONLY with valid JSON containing 12 to 20 slides and do not add unsupported claims.",
        )
        return result.model_dump()
