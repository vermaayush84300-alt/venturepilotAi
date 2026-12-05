import json
import asyncio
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
        search_query = f"{industry} {idea[:100]} market size trends {country} {audience}"
        search_queries = [search_query, f"{industry} {country} industry report market growth sources"]
        results = await asyncio.gather(*(
            SearchService.search(query, max_results=4) for query in search_queries
        ))
        seen_urls = set()
        sources = []
        for result_set in results:
            for source in result_set:
                url = source.get("url")
                if url and url not in seen_urls:
                    seen_urls.add(url)
                    sources.append(source)
        if not sources:
            return {
                "market_overview": "Current market evidence is unavailable because no configured search provider returned sources. TAM, SAM, and SOM are intentionally left unestimated.",
                "industry": industry,
                "target_segments": [],
                "customer_pain_points": [],
                "market_trends": [],
                "tam": {"value": "Not available", "methodology": "No external sources returned."},
                "sam": {"value": "Not available", "methodology": "No external sources returned."},
                "som": {"value": "Not available", "methodology": "No external sources returned."},
                "opportunities": [],
                "challenges": [],
                "sources": [],
                "research_status": "partial",
                "research_message": "Configure SEARCH_PROVIDER and SEARCH_API_KEY to retrieve and cite current market evidence.",
            }, []
        sources_context = "\n".join([f"- {s['title']} ({s['url']}): {s['description']}" for s in sources])

        prompt = f"""
You are the Market Research Agent for StartupPilot AI.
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
  "tam": {{"value": "Use a sourced estimate or write Not available", "unit": "ISO 4217 currency code from the source", "methodology": "Explain the calculation and cite source URLs; never invent figures"}},
  "sam": {{"value": "Use a sourced estimate or write Not available", "unit": "ISO 4217 currency code from the source", "methodology": "Show geography and segment assumptions; never invent figures"}},
  "som": {{"value": "Use a sourced estimate or write Not available", "unit": "ISO 4217 currency code from the source", "methodology": "Show capture assumptions; never invent figures"}},
  "opportunities": ["Opportunity 1", "Opportunity 2", "Opportunity 3"],
  "challenges": ["Challenge 1", "Challenge 2"],
  "sources": []
}}
"""
        result = await GeminiService.generate_structured(
            prompt=prompt,
            response_model=MarketResearchOutput,
            system_instruction="You are a senior market analyst. Separate sourced facts from estimates, never invent market sizes or growth rates, identify evidence gaps, and respond ONLY with valid JSON matching the requested schema."
        )
        
        output_dict = result.model_dump()
        output_dict["sources"] = sources
        return output_dict, sources
