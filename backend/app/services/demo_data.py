"""
Predefined Demo Data for FarmConnect AI.
Used ONLY when the user explicitly triggers 'Demo Mode'.
All outputs are clearly tagged with DEMO_DATA_BANNER.
"""

DEMO_DATA_BANNER = "DEMO DATA — Predefined illustrative analysis for FarmConnect AI"

DEMO_STARTUP = {
    "startup_name": "FarmConnect AI",
    "startup_idea": "AI-powered precision agriculture marketplace connecting regional farmers directly with institutional food buyers, reducing crop waste and supply chain friction.",
    "industry": "Agriculture",
    "target_audience": "Mid-sized commercial crop growers and regional restaurant/grocery distributors",
    "country": "United States",
    "available_budget": 75000.0,
    "currency": "USD",
    "startup_stage": "Research",
    "business_type": "Marketplace"
}

FARMCONNECT_DEMO_RESULTS = {
    "market_research": {
        "market_overview": f"[{DEMO_DATA_BANNER}] The global precision agriculture and farm-to-table B2B supply chain is experiencing rapid digital consolidation driven by volatile fertilizer costs, climate unpredictability, and corporate carbon-reduction mandates.",
        "industry": "AgriTech & Food Supply Chain",
        "target_segments": [
            {"name": "Mid-tier Commercial Growers (500–2,000 acres)", "size": "120,000 farms in North America", "need": "Predictable pre-harvest forward contracts"},
            {"name": "Regional Institutional Buyers", "size": "45,000 entities (schools, hospitals, regional chains)", "need": "Transparent provenance and reduced middleman margins"}
        ],
        "customer_pain_points": [
            {"point": "Excessive broker markups (25–40%) reducing farmer margins", "severity": "High"},
            {"point": "Unsold perishable yield leading to 18% post-harvest spoilage", "severity": "Critical"},
            {"point": "Opaque supply chain tracking failing sustainability audits", "severity": "Medium"}
        ],
        "market_trends": [
            {"trend": "Decentralization of grocery procurement", "impact": "Positive"},
            {"trend": "AI satellite crop yield prediction adoption", "impact": "High acceleration"},
            {"trend": "Government subsidies for regenerative agriculture tracking", "impact": "Tailwind"}
        ],
        "tam": {"value": "$28.4 Billion", "unit": "USD", "methodology": "Total global digital agricultural commerce and procurement transaction volume by 2030."},
        "sam": {"value": "$4.6 Billion", "unit": "USD", "methodology": "North American fresh produce wholesale transactions within 250 miles of urban centers."},
        "som": {"value": "$185 Million", "unit": "USD", "methodology": "Target 4% gross merchandise value capture across Pacific Northwest and Midwest regions over 36 months."},
        "opportunities": [
            "Integration with IoT soil and drone imagery to grade produce automatically before dispatch.",
            "Dynamic spot pricing based on weather anomalies and real-time regional surplus."
        ],
        "challenges": [
            "Farmer skepticism toward digital platforms without local field agent trust.",
            "Logistics fragmentation and refrigerated transit availability during peak harvest."
        ],
        "sources": [
            {"title": "USDA Economic Research Service — Farm Income and Costs", "url": "https://www.ers.usda.gov", "description": "National agricultural net farm income and commodity pricing benchmarks.", "retrieved_at": "2026-11-20"},
            {"title": "AgFunder Agri-FoodTech Investment Report", "url": "https://agfunder.com", "description": "Venture investment and market size shifts in B2B supply chain tech.", "retrieved_at": "2026-11-20"}
        ]
    },
    "competitor_analysis": {
        "competitor_overview": f"[{DEMO_DATA_BANNER}] The competitive field contains legacy commodity brokers (Sysco, US Foods), digital logistics marketplaces (ProducePay), and farm management ERPs (Granular, Climate FieldView).",
        "direct_competitors": [
            {
                "name": "ProducePay",
                "description": "Fintech and marketplace platform providing cash flow solutions and distributor connections for growers.",
                "strengths": ["Deep capital access", "Established Latin American trade lanes"],
                "weaknesses": ["High financing fees", "Limited real-time freshness telemetry"],
                "pricing": "1.5% - 3.5% transaction commission plus financing interest"
            },
            {
                "name": "FarmLink Direct",
                "description": "Regional online wholesale directory connecting local growers with restaurants.",
                "strengths": ["Strong grassroots organic brand loyalty"],
                "weaknesses": ["Manual reconciliation", "No predictive yield matching"],
                "pricing": "$199/month subscription for distributors"
            }
        ],
        "indirect_competitors": [
            {
                "name": "Traditional Produce Brokers",
                "description": "Offline relationship-driven wholesale intermediaries controlling terminal markets.",
                "threat_level": "Medium (slow to adopt software but high relationship lock-in)"
            }
        ],
        "comparison": [
            {"feature": "AI Pre-Harvest Yield Matching", "us": "Proprietary", "produce_pay": "No", "traditional": "No"},
            {"feature": "Take Rate / Fee", "us": "6% Commission", "produce_pay": "8-12% Total", "traditional": "25-35% Markup"},
            {"feature": "Automated Quality Grading", "us": "Computer Vision", "produce_pay": "Manual inspection", "traditional": "Manual"}
        ],
        "competitive_strengths": [
            "End-to-end automated forward contracting before produce leaves the field.",
            "Lower commission overhead compared to traditional 30% broker fees."
        ],
        "market_gaps": [
            "Lack of unified quality certification for mid-scale organic growers.",
            "Absence of transparent spot pricing for imperfect or surplus cosmetically flawed crops."
        ],
        "differentiation_strategy": [
            "Lead with AI pre-harvest forecasting to lock buyers 3 weeks before harvest.",
            "Guarantee 48-hour payment terms to farmers to drive supply-side acquisition."
        ],
        "sources": [
            {"title": "Crunchbase AgriTech Landscape 2026", "url": "https://www.crunchbase.com", "description": "Market competitor profiles and funding histories.", "retrieved_at": "2026-11-20"}
        ]
    },
    "business_model": {
        "business_model_type": "Two-Sided B2B Marketplace with SaaS Logistics Add-on",
        "value_proposition": f"[{DEMO_DATA_BANNER}] Maximizing grower yield profitability by bypassing predatory broker markups while securing guaranteed fresh, traceable produce for institutional kitchens within 24 hours of harvest.",
        "customer_segments": [
            "Mid-sized vegetable and fruit growers ($1M–$10M gross farm receipts)",
            "Hospitality groups, corporate campuses, and regional school districts"
        ],
        "channels": [
            "Direct regional agricultural co-op partnerships",
            "Farm bureau conferences and grower association sponsorships",
            "Outbound sales to commercial food service management companies (Compass, Aramark)"
        ],
        "customer_relationships": [
            "Dedicated agricultural onboarding managers for farming co-ops",
            "Self-service procurement portal with automated invoice reconciliation for buyers"
        ],
        "revenue_streams": [
            {"name": "Marketplace Take Rate", "model": "Commission", "rate": "6% per completed transaction paid by buyer"},
            {"name": "Premium Dispatch Telemetry", "model": "SaaS Subscription", "rate": "$149/month per institutional buyer depot"},
            {"name": "Early Farmer Payout Fee", "model": "Fintech Factoring", "rate": "1.8% for instant 24h settlement"}
        ],
        "key_resources": [
            "Proprietary matching algorithm and crop grading model",
            "Regional vetted refrigerated freight carrier network",
            "Agricultural co-op trust network"
        ],
        "key_activities": [
            "Supply-side farmer onboarding and harvest calendar ingestion",
            "Buyer demand aggregation and automated spot order routing",
            "Dispute mediation and freshness guarantee escrow"
        ],
        "key_partners": [
            "Third-party refrigerated LTL freight providers",
            "Regional Agricultural Extension Offices and Universities",
            "Commercial farm credit unions"
        ],
        "cost_structure": [
            {"category": "Cloud Infrastructure & ML Inference", "percent": "15%"},
            {"category": "Sales & Field Extension Agents", "percent": "40%"},
            {"category": "Customer Support & Quality Escrow Reserve", "percent": "20%"},
            {"category": "Payment Processing & Insurance", "percent": "25%"}
        ],
        "pricing_strategy": [
            {"tier": "Standard Grower", "fee": "Free to list, 0% seller fee (100% grower retention)"},
            {"tier": "Institutional Buyer", "fee": "6% platform procurement surcharge (net 20% cheaper than Sysco)"}
        ],
        "assumptions": [
            "Buyers currently tolerate 25%+ broker margins and will switch for 15%+ savings.",
            "Regional freight capacity can be contracted flexibly on a per-pallet basis."
        ]
    },
    "financial_analysis": {
        "currency": "USD",
        "initial_investment": 75000.0,
        "monthly_expenses": 8200.0,
        "revenue_assumptions": {
            "average_order_value": 3400.0,
            "take_rate_percent": 6.0,
            "average_platform_revenue_per_order": 204.0,
            "starting_monthly_orders": 15,
            "monthly_order_growth_rate": 18.0
        },
        "scenarios": {
            "conservative": {
                "month_12_revenue": 14280.0,
                "month_24_revenue": 58900.0,
                "month_36_revenue": 148000.0,
                "break_even_month": 16,
                "year_1_net_margin_percent": -38.5,
                "description": "Slow farm onboarding; 10% month-over-month growth."
            },
            "base": {
                "month_12_revenue": 24480.0,
                "month_24_revenue": 118500.0,
                "month_36_revenue": 342000.0,
                "break_even_month": 11,
                "year_1_net_margin_percent": 14.2,
                "description": "Steady regional co-op adoption; 18% month-over-month growth."
            },
            "optimistic": {
                "month_12_revenue": 48960.0,
                "month_24_revenue": 242000.0,
                "month_36_revenue": 780000.0,
                "break_even_month": 7,
                "year_1_net_margin_percent": 32.0,
                "description": "Anchor contract with multi-state corporate dining provider."
            }
        },
        "break_even": {
            "target_monthly_orders": 41,
            "monthly_gmv_required": 139400.0,
            "estimated_month": 11
        },
        "financial_risks": [
            "High seasonality of harvest cycles causing cash flow dips in Q1 winter months.",
            "Working capital strain if factoring farmer early payouts before buyer Net-30 invoice settles."
        ],
        "assumptions": [
            "All forecasts are illustrative estimates generated by the Financial Intelligence model.",
            "Initial $75,000 budget provides 9.1 months of lean pre-break-even runway."
        ]
    },
    "risk_analysis": {
        "overall_risk_level": "Medium-High",
        "risks": [
            {
                "description": "Crop spoilage or transit refrigeration breakdown resulting in cargo rejection.",
                "category": "Operational",
                "likelihood": 3,
                "impact": 4,
                "risk_score": 12,
                "severity": "High",
                "mitigation": "Mandate IoT temperature sensors in all contracted trucks and maintain a secondary liquidation channel with food banks/juicing plants.",
                "suggested_owner": "Head of Logistics Operations"
            },
            {
                "description": "Food safety contamination (e.g., E. coli outbreak) traced through platform.",
                "category": "Legal & Regulatory",
                "likelihood": 2,
                "impact": 5,
                "risk_score": 10,
                "severity": "High",
                "mitigation": "Strict FSMA (Food Safety Modernization Act) compliance verification and require $5M umbrella liability policy from all participating farms.",
                "suggested_owner": "General Counsel / Compliance"
            },
            {
                "description": "Supply-demand liquidity imbalance during first harvest season.",
                "category": "Market",
                "likelihood": 4,
                "impact": 3,
                "risk_score": 12,
                "severity": "High",
                "mitigation": "Focus initial launch strictly on two staple high-volume crops (lettuce & tomatoes) within a 100-mile closed regional corridor.",
                "suggested_owner": "Founder / Growth Lead"
            },
            {
                "description": "Farmers and buyers bypassing the platform after initial introduction.",
                "category": "Customer Acquisition",
                "likelihood": 4,
                "impact": 3,
                "risk_score": 12,
                "severity": "Medium",
                "mitigation": "Bundle free cargo insurance, escrow guarantees, and instant invoice payment to make on-platform settlement indispensable.",
                "suggested_owner": "Product Manager"
            }
        ],
        "high_priority_risks": [
            {"risk": "Perishable cargo spoilage", "score": 12, "action": "Automated IoT cargo monitoring"},
            {"risk": "Platform disintermediation", "score": 12, "action": "Financial factoring incentives for on-platform transactions"}
        ],
        "mitigation_strategy": [
            "Establish strict FSMA digital certification badges before allowing growers to accept bids.",
            "Maintain insurance-backed guarantee covering up to $10,000 per shipment for transit damage."
        ]
    },
    "validation_analysis": {
        "feasibility_summary": f"[{DEMO_DATA_BANNER}] FarmConnect AI exhibits strong market feasibility due to high broker dissatisfaction and institutional pressure for traceable local food. Technical feasibility is high using existing cloud APIs; operational feasibility requires focused geographic concentration.",
        "problem_solution_fit": "Strong. Farmers report acute margin dissatisfaction with brokers (8.2/10 urgency), while institutional buyers face supply chain volatility.",
        "market_feasibility": "Moderate-High. $4.6B regional SAM provides ample headroom without requiring nationwide logistics on day one.",
        "technical_feasibility": "High. The matching algorithms and ordering workflows rely on proven web and mobile technologies.",
        "financial_feasibility": "Strong. Break-even achieved at ~41 monthly orders under base-case unit economics.",
        "strengths": [
            "Clear cost arbitrage against 30% legacy broker markups.",
            "Alignment with federal local food procurement mandates."
        ],
        "weaknesses": [
            "Cold-chain logistics coordination is operationally complex.",
            "High customer education curve for multi-generational farm managers."
        ],
        "assumptions_to_test": [
            {"assumption": "Farmers will adopt a web/mobile interface during active harvest hours.", "priority": "Critical"},
            {"assumption": "Commercial buyers will accept 48-hour delivery windows instead of next-morning.", "priority": "High"},
            {"assumption": "LTL refrigerated carriers have excess pallet capacity on existing routes.", "priority": "High"}
        ],
        "customer_interview_questions": [
            {"target": "Farmer", "question": "What percentage of your harvest ends up discounted or dumped due to broker rejection at the loading dock?"},
            {"target": "Farmer", "question": "How many days does it typically take from shipping produce until cash is deposited in your operating account?"},
            {"target": "Commercial Chef / Buyer", "question": "What is the single biggest operational headache when ordering produce from broadline distributors like Sysco?"}
        ],
        "mvp_experiments": [
            {"name": "Concierge WhatsApp Matching", "description": "Manually match 10 farmers with 5 local restaurants via a simple WhatsApp group before building code.", "duration": "2 Weeks", "cost": "$500", "success_metric": "5 completed paid orders ($15,000 GMV)"},
            {"name": "Grower Pre-Registration Landing Page", "description": "Run targeted Facebook/AgWeb ads to farm owners offering a free 2026 produce pricing benchmark report.", "duration": "10 Days", "cost": "$750", "success_metric": "50 verified farm signups with crop details"}
        ],
        "success_metrics": [
            "Farmer retention rate > 80% after second harvest cycle",
            "Buyer order recurrence of at least 2.5 orders per month",
            "Transit spoilage dispute rate < 1.5% of total GMV"
        ]
    },
    "pitch_outline": {
        "deck_title": "FarmConnect AI — The Autonomous Farm-to-Institution Operating System",
        "slides": [
            {"slide_number": 1, "title": "FarmConnect AI", "key_points": ["Connecting regional growers directly with institutional buyers.", "Tagline: Freshness Guaranteed, Brokers Eliminated.", "Seed Stage | $750k Financing Round"], "visual_suggestion": "High-contrast hero photo of smart tractor in field with clean digital interface overlay."},
            {"slide_number": 2, "title": "The Problem: The $28B Broken Food Middleman", "key_points": ["Brokers extract 25-35% of farm revenues without providing tech transparency.", "18% of harvest spoiled due to inefficient multi-hop transit.", "Farmers wait 60–90 days for settlement."], "visual_suggestion": "Flow diagram showing messy 5-intermediary chain vs. FarmConnect direct connection."},
            {"slide_number": 3, "title": "The Solution: Autonomous Direct Procurement", "key_points": ["AI matches buyers with crops 3 weeks pre-harvest.", "Guaranteed 48h settlement for farmers.", "15% cost savings for institutional dining kitchens."], "visual_suggestion": "Product mockup showing automated forward-matching dashboard and mobile bid acceptance."},
            {"slide_number": 4, "title": "Product Architecture", "key_points": ["Grower harvest calendar ingestion via voice/web.", "Automated dynamic pricing engine.", "Cold-chain route telemetry and QA escrow."], "visual_suggestion": "Three-column screenshot tour: Farmer mobile view, matching engine, buyer dispatch tracker."},
            {"slide_number": 5, "title": "Market Opportunity: $28.4B TAM", "key_points": ["TAM: $28.4B global digital farm commerce.", "SAM: $4.6B North American regional wholesale.", "SOM: $185M initial Pacific Northwest & Midwest target."], "visual_suggestion": "Three concentric circular TAM/SAM/SOM market sizing rings."},
            {"slide_number": 6, "title": "Competitive Landscape", "key_points": ["Legacy brokers: High margin, low technology.", "ProducePay: Focused on finance, not local logistics.", "FarmConnect AI: Localized cold-chain matching at 6% take rate."], "visual_suggestion": "2x2 positioning matrix with axes: 'Direct Farm-to-Table' vs 'Digital Automation'."},
            {"slide_number": 7, "title": "Business Model & Unit Economics", "key_points": ["6% buyer transaction fee on $3,400 average order ($204 net per order).", "$149/mo enterprise depot SaaS add-on.", "1.8% instant payout factoring fee."], "visual_suggestion": "Clean unit economics breakdown chart showing margin expansion as volume compounds."},
            {"slide_number": 8, "title": "Go-To-Market Strategy", "key_points": ["Supply anchor: Partnering with regional fruit & vegetable cooperatives.", "Demand pull: Inbound sales to university dining halls and regional hospital networks.", "Flywheel: Farmers invite neighboring farms to share refrigerated pallet space."], "visual_suggestion": "Flywheel diagram illustrating density reduction in transit costs."},
            {"slide_number": 9, "title": "Financial Projections", "key_points": ["Break-even reached at Month 11 (41 orders/month).", "Year 2 Projected Revenue: $1.4M GMV ($118k Net).", "Year 3 Projected Revenue: $5.7M GMV ($342k Net)."], "visual_suggestion": "Bar chart with 36-month revenue projection and break-even crossover line."},
            {"slide_number": 10, "title": "Competitive Moats", "key_points": ["Proprietary harvest prediction data flywheel.", "High switching cost once co-op ERP is synced.", "Localized refrigerated distribution network density."], "visual_suggestion": "Three-pillar architectural defensibility graphic."},
            {"slide_number": 11, "title": "Execution Plan & Key Milestones", "key_points": ["Month 1–3: Closed regional beta in Pacific Northwest (10 farms).", "Month 4–6: Launch commercial ordering portal; hit 50 monthly orders.", "Month 7–12: Expand to California Central Valley; achieve cash-flow positivity."], "visual_suggestion": "Gantt timeline with green milestone checkmarks."},
            {"slide_number": 12, "title": "The Ask: $750,000 Seed Investment", "key_points": ["45% Engineering & ML yield prediction.", "35% Field sales and grower onboarding.", "20% Logistics escrow and working capital reserve.", "18 Months runway to $2.5M run-rate."], "visual_suggestion": "Clean pie chart showing use of funds alongside investor contact information."}
        ]
    },
    "execution_roadmap": {
        "roadmap_title": "FarmConnect AI — 90-Day MVP Execution Sprint Blueprint",
        "duration_days": 90,
        "milestones": [
            {
                "days_range": "Days 1–15",
                "title": "Problem Validation & Field Interviews",
                "description": "Validate harvest payment pain points with 20 growers in target regional co-op.",
                "deliverables": ["20 recorded grower discovery interviews", "Validated 5-point contract feature wishlist", "Signed LOIs from 3 institutional food service managers"]
            },
            {
                "days_range": "Days 16–30",
                "title": "MVP Product Architecture & Spec",
                "description": "Architect the core forward-order matching engine and database schema.",
                "deliverables": ["Figma click-through prototypes for farmer and buyer", "FastAPI + PostgreSQL order-matching microservice", "Third-party Stripe Connect escrow integration plan"]
            },
            {
                "days_range": "Days 31–60",
                "title": "Core MVP Development & Testing",
                "description": "Build the functional web portal for farm inventory listing and buyer checkout.",
                "deliverables": ["Working grower mobile responsive harvest entry page", "Buyer spot marketplace catalogue with real-time stock", "Automated SMS order dispatch notification bot"]
            },
            {
                "days_range": "Days 61–75",
                "title": "Closed Alpha Pilot Launch",
                "description": "Execute first 15 live agricultural deliveries with 5 anchor farms and 3 institutional kitchens.",
                "deliverables": ["15 completed, fully paid pallet shipments", "Zero safety or cold-chain compliance breaches", "Sub-24h payment disbursement verified for growers"]
            },
            {
                "days_range": "Days 76–90",
                "title": "Public Regional Launch & Investor Demo",
                "description": "Open platform to all farms across target regional corridor and prepare seed deck metrics.",
                "deliverables": ["Public self-serve onboarding portal live", "Verified $50,000 monthly GMV pipeline", "Completed 12-slide investor pitch deck with verified pilot metrics"]
            }
        ],
        "tasks": [
            {"title": "Conduct 20 In-Person Grower Interviews", "description": "Meet with Yakima Valley vegetable growers to map broker payment cycles.", "priority": "High", "estimated_duration": "10 Days", "dependencies": [], "milestone": "Days 1–15", "suggested_role": "Founder"},
            {"title": "Draft Food Safety Liability Waiver", "description": "Work with agricultural attorney to establish FSMA quality warranties.", "priority": "High", "estimated_duration": "5 Days", "dependencies": [], "milestone": "Days 1–15", "suggested_role": "Legal"},
            {"title": "Design Mobile Harvest Entry Wireframes", "description": "Design low-cognitive-load screens for growers typing on tractors.", "priority": "Medium", "estimated_duration": "7 Days", "dependencies": ["Conduct 20 In-Person Grower Interviews"], "milestone": "Days 16–30", "suggested_role": "Product Designer"},
            {"title": "Implement Matching & Escrow Backend", "description": "Develop FastAPI endpoints for buyer bids and grower acceptance.", "priority": "High", "estimated_duration": "18 Days", "dependencies": ["Design Mobile Harvest Entry Wireframes"], "milestone": "Days 31–60", "suggested_role": "Lead Engineer"},
            {"title": "Contract Local Refrigerated Courier", "description": "Partner with on-demand LTL refrigerated delivery service.", "priority": "High", "estimated_duration": "8 Days", "dependencies": [], "milestone": "Days 31–60", "suggested_role": "Operations Lead"},
            {"title": "Execute 15 Closed Pilot Shipments", "description": "Hands-on monitoring of loading, transport, and kitchen delivery.", "priority": "Critical", "estimated_duration": "14 Days", "dependencies": ["Implement Matching & Escrow Backend", "Contract Local Refrigerated Courier"], "milestone": "Days 61–75", "suggested_role": "All Hands"},
            {"title": "Compile Pilot Data for Seed Investors", "description": "Synthesize customer quotes, delivered GMV, and margin retention.", "priority": "High", "estimated_duration": "6 Days", "dependencies": ["Execute 15 Closed Pilot Shipments"], "milestone": "Days 76–90", "suggested_role": "Founder"}
        ],
        "success_metrics": [
            "100% of pilot shipments delivered within 24 hours of harvest",
            "Zero payment disputes on initial 15 pilot orders",
            "At least 8 of 10 pilot farmers commit to listing their next harvest cycle"
        ]
    }
}
