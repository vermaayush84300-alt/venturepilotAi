import json
from typing import Dict, Any, Tuple, List
from backend.app.schemas.agent_outputs import CompetitorOutput
from backend.app.services.gemini_service import GeminiService
from backend.app.services.search_service import SearchService
from backend.app.services.demo_data import FARMCONNECT_DEMO_RESULTS

class CompetitorIntelligenceAgent:
    AGENT_NAME = "competitor_analysis"

    @staticmethod
    async def run(context: Dict[str, Any], market_intel: Dict[str, Any] = None, is_demo: bool = False) -> Tuple[Dict[str, Any], List[Dict[str, Any]]]:
        if is_demo:
            data = FARMCONNECT_DEMO_RESULTS["competitor_analysis"]
            return data, data.get("sources", [])

        name = context.get("startup_name", "Startup")
        idea = context.get("startup_idea", "")
        industry = context.get("industry", "Technology")
        model = context.get("business_type", "B2B")

        # 1. Search for competitors
        search_query = f"{industry} top competitors alternatives {idea[:40]}"
        sources = await SearchService.search(search_query, max_results=3)
        sources_context = "\n".join([f"- {s['title']} ({s['url']}): {s['description']}" for s in sources])

        prompt = f"""
You are the Competitor Intelligence Agent for VenturePilot AI.
Analyze the competitive landscape and defensibility moats for:

Startup: {name}
Industry: {industry}
Business Model: {model}
Core Value Proposition: {idea}

Competitor Research Signals:
{sources_context}

Return a valid JSON object matching this schema:
{{
  "competitor_overview": "Overview of the competitive dynamics and incumbent landscape.",
  "direct_competitors": [
    {{
      "name": "Competitor Name",
      "description": "What they do and target audience",
      "strengths": ["Strength 1", "Strength 2"],
      "weaknesses": ["Weakness 1", "Weakness 2"],
      "pricing": "Publicly known or estimated pricing structure"
    }}
  ],
  "indirect_competitors": [
    {{"name": "Indirect Competitor or Substitute", "description": "How customers currently solve the problem", "threat_level": "Low or Medium or High"}}
  ],
  "comparison": [
    {{"feature": "Key Feature or Moat", "us": "Our Capability", "comp1": "Competitor A", "comp2": "Competitor B"}}
  ],
  "competitive_strengths": ["Unique Advantage 1", "Advantage 2"],
  "market_gaps": ["Unaddressed gap in current offerings"],
  "differentiation_strategy": ["Core positioning move to win against incumbents"],
  "sources": []
}}
"""
        result = await GeminiService.generate_structured(
            prompt=prompt,
            response_model=CompetitorOutput,
            system_instruction="You are a competitive intelligence strategist for startups. Respond ONLY with raw JSON."
        )

        output_dict = result.model_dump()
        output_dict["sources"] = sources
        return output_dict, sources
