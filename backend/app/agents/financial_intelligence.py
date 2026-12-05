from typing import Dict, Any
from backend.app.services.demo_data import FARMCONNECT_DEMO_RESULTS


class FinancialIntelligenceAgent:
    AGENT_NAME = "financial_analysis"

    @staticmethod
    async def run(
        context: Dict[str, Any],
        business_model: Dict[str, Any] = None,
        is_demo: bool = False,
    ) -> Dict[str, Any]:
        if is_demo:
            return FARMCONNECT_DEMO_RESULTS["financial_analysis"]

        # Project setup supplies capital and currency, but not price, customer,
        # operating cost, or growth assumptions. Leave those outputs unset until
        # the founder enters them in the Financial Planning screen.
        budget = float(context.get("available_budget", 0.0) or 0.0)
        currency = context.get("currency", "INR")
        return {
            "currency": currency,
            "initial_investment": budget if budget > 0 else None,
            "monthly_expenses": None,
            "revenue_assumptions": {},
            "scenarios": {},
            "break_even": {},
            "financial_risks": [],
            "assumptions": [
                f"Available startup budget entered: {budget:g} {currency}. This is founder-provided capital, not an investment recommendation."
                if budget > 0 else "No startup budget was entered.",
                "Revenue and break-even estimates need founder inputs for price, reachable customers, conversion, monthly costs, and growth.",
                "Enter planning assumptions in Financial Planning to calculate an illustrative forecast.",
            ],
        }
