import json
from datetime import datetime
from typing import Dict, Any, Tuple, List
from backend.app.schemas.agent_outputs import MarketResearchOutput
from backend.app.services.gemini_service import GeminiService
from backend.app.services.search_service import SearchService
from backend.app.services.demo_data import FARMCONNECT_DEMO_RESULTS

class MarketResearchAgent:
    AGENT_NAME = "market_research"

    @staticmethod
    async def run(context: Dict[str, Any], is_demo: bool = False) -> Tuple[Dict[str, Any], List[Dict[str, Any]]]:
        if is_demo:
            data = FARMCONNECT_DEMO_RESULTS["market_research"]
            return data, data.get("sources", [])

        # Live Gemini AI Run
        name = context.get("startup_name", "Startup")
        idea = context.get("startup_idea", "")
        industry = context.get("industry", "Technology")
        audience = context.get("target_audience", "Businesses")
        country = context.get("country", "Global")

        # 1. Search for industry trends and market size
        search_query = f"{industry} market size trends TAM {country}"
        sources = await SearchService.search(search_query, max_results=3)
        sources_context = "\n".join([f"- {s['title']} ({s['url']}): {s['description']}" for s in sources])

        prompt = f"""
You are the Market Research Agent for VenturePilot AI.
Analyze the market opportunity for the following startup idea:

Startup Name: {name}
Industry: {industry}
Core Idea: {idea}
Target Audience: {audience}
Target Geography: {country}

Web Research Findings:
{sources_context}

Return a valid JSON object matching this exact schema:
{{
  "market_overview": "Comprehensive 2-3 paragraph market size, growth drivers, and macroeconomic overview.",
  "industry": "{industry}",
  "target_segments": [
    {{"name": "Segment Name", "size": "Estimated count or volume", "need": "Primary acute need"}}
  ],
  "customer_pain_points": [
    {{"point": "Pain point description", "severity": "High or Medium or Critical"}}
  ],
  "market_trends": [
    {{"trend": "Market shift or technological trend", "impact": "Impact on venture"}}
  ],
  "tam": {{"value": "$X.X Billion", "unit": "USD", "methodology": "Clear transparent bottom-up or top-down calculation methodology"}},
  "sam": {{"value": "$X.X Million or Billion", "unit": "USD", "methodology": "Regional serviceable market calculation"}},
  "som": {{"value": "$X.X Million", "unit": "USD", "methodology": "3-5 year realistic obtainable capture"}},
  "opportunities": ["Opportunity 1", "Opportunity 2", "Opportunity 3"],
  "challenges": ["Challenge 1", "Challenge 2"],
  "sources": []
}}
"""
        result = await GeminiService.generate_structured(
            prompt=prompt,
            response_model=MarketResearchOutput,
            system_instruction="You are a senior venture capital market analyst. Respond ONLY with valid, unescaped JSON matching the requested schema."
        )
        
        output_dict = result.model_dump()
        output_dict["sources"] = sources
        return output_dict, sources
