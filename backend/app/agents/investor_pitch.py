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
        is_demo: bool = False
    ) -> Dict[str, Any]:
        if is_demo:
            return FARMCONNECT_DEMO_RESULTS["pitch_outline"]

        name = context.get("startup_name", "Startup")
        idea = context.get("startup_idea", "")
        industry = context.get("industry", "Technology")
        currency = context.get("currency", "USD")

        # Synthesize context summary
        tam_str = market_intel.get("tam", {}).get("value", "$10B+") if market_intel else "$5B+"
        diff_str = ", ".join(competitor_intel.get("competitive_strengths", ["Proprietary architecture"])) if competitor_intel else "Proprietary AI"
        rev_str = business_model.get("business_model_type", "SaaS") if business_model else "Subscription"

        prompt = f"""
You are the Investor Pitch Architect Agent for VenturePilot AI.
Synthesize the complete multi-agent intelligence results for '{name}' into a venture-grade 12-slide investor pitch deck outline following the Sequoia and Y Combinator narrative structure.

Startup Context:
Name: {name}
Industry: {industry}
Core Proposition: {idea}
Estimated TAM: {tam_str}
Core Differentiation: {diff_str}
Monetization: {rev_str}

Generate EXACTLY 12 numbered slides matching this sequence:
Slide 1: Startup Title & Vision Hook
Slide 2: The Problem
Slide 3: The Solution
Slide 4: Product Architecture & User Journey
Slide 5: Market Opportunity (TAM / SAM / SOM)
Slide 6: Competitor Landscape & Defensibility
Slide 7: Business Model & Unit Economics
Slide 8: Go-To-Market & Distribution Strategy
Slide 9: 3-Year Financial Projections & Break-Even
Slide 10: Competitive Advantages & Moats
Slide 11: Execution Plan & Team Needs
Slide 12: Funding Ask & Use of Proceeds

Return a valid JSON object matching this schema:
{{
  "deck_title": "{name} — Investor Presentation Deck",
  "slides": [
    {{
      "slide_number": 1,
      "title": "Title",
      "key_points": ["Bullet 1", "Bullet 2", "Bullet 3"],
      "visual_suggestion": "Description of chart, diagram, or UI graphic to show on slide"
    }}
  ]
}}
"""
        result = await GeminiService.generate_structured(
            prompt=prompt,
            response_model=PitchOutput,
            system_instruction="You are a venture capitalist pitch coach. Respond ONLY with raw valid JSON containing exactly 12 slides."
        )
        return result.model_dump()
