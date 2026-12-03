import json
from typing import Dict, Any
from backend.app.schemas.agent_outputs import FinancialOutput
from backend.app.services.gemini_service import GeminiService
from backend.app.services.demo_data import FARMCONNECT_DEMO_RESULTS

class FinancialIntelligenceAgent:
    AGENT_NAME = "financial_analysis"

    @staticmethod
    def _compute_financials(budget: float, currency: str, business_type: str) -> Dict[str, Any]:
        """
        Pure Python numerical engine to ensure mathematical consistency.
        Calculates burn rate, runway, break-even, and 3-tier scenario growth.
        """
        initial_investment = max(float(budget), 10000.0)
        
        # Monthly operating expense based on lean team run-rate
        monthly_expenses = round(initial_investment / 8.5, 2)  # ~8.5 months base runway
        
        # Pricing assumption based on business type
        is_b2b = "b2b" in business_type.lower() or "enterprise" in business_type.lower()
        price_per_unit = 250.0 if is_b2b else 49.0
        cogs_percent = 0.20  # 80% gross margin
        net_rev_per_unit = price_per_unit * (1.0 - cogs_percent)

        # Break-even calculation
        break_even_units_needed = int(monthly_expenses / net_rev_per_unit) + 1
        break_even_gmv = round(break_even_units_needed * price_per_unit, 2)

        def calculate_scenario(growth_rate: float, starting_units: int, break_even_target: int):
            rev_12 = 0.0
            rev_24 = 0.0
            rev_36 = 0.0
            units = starting_units
            break_even_month = 12

            for m in range(1, 37):
                monthly_rev = round(units * price_per_unit, 2)
                if m == 12:
                    rev_12 = monthly_rev
                elif m == 24:
                    rev_24 = monthly_rev
                elif m == 36:
                    rev_36 = monthly_rev
                
                if units >= break_even_target and break_even_month == 12:
                    break_even_month = m
                
                units = int(units * (1.0 + growth_rate))

            return {
                "month_12_revenue": rev_12,
                "month_24_revenue": rev_24,
                "month_36_revenue": rev_36,
                "break_even_month": break_even_month,
                "unit_price": price_per_unit,
                "monthly_growth_rate_percent": round(growth_rate * 100, 1)
            }

        conservative = calculate_scenario(0.10, 12 if is_b2b else 35, break_even_units_needed)
        conservative["description"] = "Conservative: 10% MoM growth, extended adoption curve."
        conservative["year_1_net_margin_percent"] = -25.0

        base = calculate_scenario(0.18, 15 if is_b2b else 50, break_even_units_needed)
        base["description"] = "Base Plan: 18% MoM growth, healthy organic referral loops."
        base["year_1_net_margin_percent"] = 12.5

        optimistic = calculate_scenario(0.28, 20 if is_b2b else 80, break_even_units_needed)
        optimistic["description"] = "Optimistic: 28% MoM growth with aggressive inbound distribution."
        optimistic["year_1_net_margin_percent"] = 28.0

        return {
            "currency": currency,
            "initial_investment": initial_investment,
            "monthly_expenses": monthly_expenses,
            "revenue_assumptions": {
                "unit_price": price_per_unit,
                "gross_margin_percent": 80.0,
                "monthly_marketing_budget": round(monthly_expenses * 0.35, 2),
                "customer_acquisition_cost_benchmark": round(price_per_unit * 1.5, 2)
            },
            "scenarios": {
                "conservative": conservative,
                "base": base,
                "optimistic": optimistic
            },
            "break_even": {
                "target_monthly_customers": break_even_units_needed,
                "monthly_revenue_target": break_even_gmv,
                "estimated_month": base["break_even_month"]
            }
        }

    @staticmethod
    async def run(
        context: Dict[str, Any],
        business_model: Dict[str, Any] = None,
        is_demo: bool = False
    ) -> Dict[str, Any]:
        if is_demo:
            return FARMCONNECT_DEMO_RESULTS["financial_analysis"]

        budget = float(context.get("available_budget", 50000.0) or 50000.0)
        currency = context.get("currency", "USD")
        btype = context.get("business_type", "B2B")
        name = context.get("startup_name", "Startup")

        # 1. Pure Python mathematical calculations
        computed = FinancialIntelligenceAgent._compute_financials(budget, currency, btype)

        # 2. Enrich with Gemini strategic risks and assumptions
        prompt = f"""
You are the Financial Intelligence Agent for VenturePilot AI.
Given the following Python-computed financial model for '{name}':

Initial Capital: {computed['initial_investment']} {currency}
Lean Monthly Burn: {computed['monthly_expenses']} {currency}
Break-even Target: {computed['break_even']['target_monthly_customers']} customers/month ({computed['break_even']['monthly_revenue_target']} {currency})

Generate 3-4 specific financial and cash-flow risks, and 3 explicit financial assumptions.
Return a valid JSON object matching this schema:
{{
  "financial_risks": [
    "Risk 1 (e.g. Working capital delay on Net-60 enterprise accounts)",
    "Risk 2",
    "Risk 3"
  ],
  "assumptions": [
    "All financial projections are illustrative estimates based on Python mathematical modeling.",
    "Assumption on CAC payback period",
    "Assumption on team hiring timeline"
  ]
}}
"""
        try:
            enrichment = await GeminiService.generate_structured(
                prompt=prompt,
                response_model=FinancialOutput,
                system_instruction="You are a startup CFO. Respond ONLY with raw valid JSON."
            )
            computed["financial_risks"] = enrichment.financial_risks
            computed["assumptions"] = enrichment.assumptions
        except Exception as e:
            computed["financial_risks"] = [
                "Customer acquisition costs exceeding initial unit economics projections.",
                "Working capital delays in receivables settlement.",
                "Extended sales cycle impacting zero-cash runway."
            ]
            computed["assumptions"] = [
                "All projections are illustrative numerical estimates calculated by Python model.",
                "Gross margins modeled at ~80% SaaS standard.",
                f"Initial capital of {budget} {currency} provides ~8.5 months lean runway."
            ]

        return computed
