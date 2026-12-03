import json
from typing import Dict, Any
from backend.app.schemas.agent_outputs import BusinessModelOutput
from backend.app.services.gemini_service import GeminiService
from backend.app.services.demo_data import FARMCONNECT_DEMO_RESULTS

class BusinessModelAgent:
    AGENT_NAME = "business_model"

    @staticmethod
    async def run(
        context: Dict[str, Any],
        market_intel: Dict[str, Any] = None,
        competitor_intel: Dict[str, Any] = None,
        is_demo: bool = False
    ) -> Dict[str, Any]:
        if is_demo:
            return FARMCONNECT_DEMO_RESULTS["business_model"]

        name = context.get("startup_name", "Startup")
        idea = context.get("startup_idea", "")
        industry = context.get("industry", "Technology")
        business_type = context.get("business_type", "B2B")
        target_audience = context.get("target_audience", "Customers")

        diff_str = ""
        if competitor_intel and "differentiation_strategy" in competitor_intel:
            diff_str = f"Competitor Gaps Identified: {json.dumps(competitor_intel['differentiation_strategy'])}"

        prompt = f"""
You are the Business Strategist Agent for VenturePilot AI.
Design an actionable business model canvas, revenue engines, and pricing tiers for:

Startup: {name}
Industry: {industry}
Commercial Type: {business_type}
Target Audience: {target_audience}
Value Proposition: {idea}
{diff_str}

Return a valid JSON object matching this schema:
{{
  "business_model_type": "{business_type} with monetization strategy",
  "value_proposition": "Sharply articulated unique customer value proposition",
  "customer_segments": ["Segment 1", "Segment 2"],
  "channels": ["Channel 1", "Channel 2"],
  "customer_relationships": ["Self-serve / High touch / Community"],
  "revenue_streams": [
    {{"name": "Stream Name", "model": "Subscription or Commission or One-off", "rate": "Pricing and billing frequency"}}
  ],
  "key_resources": ["Core tech", "Data", "Team"],
  "key_activities": ["Engineering", "GTM Sales"],
  "key_partners": ["Integration partners", "Suppliers"],
  "cost_structure": [
    {{"category": "Category", "percent": "Percentage of operating expenditure"}}
  ],
  "pricing_strategy": [
    {{"tier": "Starter or Pro", "fee": "$XX per unit/month"}}
  ],
  "assumptions": ["Key commercial assumptions to validate"]
}}
"""
        result = await GeminiService.generate_structured(
            prompt=prompt,
            response_model=BusinessModelOutput,
            system_instruction="You are a monetization and business model expert. Respond ONLY with valid raw JSON."
        )
        return result.model_dump()
