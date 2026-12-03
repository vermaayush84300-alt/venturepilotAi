"use client";

import React from "react";
import { AgentPageView } from "@/components/agents/AgentPageView";
import { DollarSign, TrendingUp, BarChart3 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

export default function FinancialPlanningPage() {
  return (
    <AgentPageView
      agentKey="financial_analysis"
      moduleTitle="Financial Planning Intelligence"
      agentName="Financial Intelligence Agent"
      tagline="Quantitative 3-Year Pro-Forma & Break-Even Modeling"
      icon={DollarSign}
      overview="Executes Python numerical models to project 36-month P&L statements, calculate runway burn rates, model pricing tiers, and pinpoint cash break-even milestones."
      inputs={[
        "Initial budget and capital constraints",
        "Target pricing structure and estimated COGS",
        "Assumed hiring plan and baseline operational overhead",
      ]}
      plannedOutputs={[
        "36-month pro-forma revenue, expense, and EBITDA forecast",
        "Cash burn rate curve and runway depletion projection",
        "Break-even customer volume and revenue requirements",
        "Conservative, Moderate, and Aggressive scenario matrix",
      ]}
      renderResult={(data) => {
        const currency = data.currency || "USD";
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">Initial Capital Needed</span>
                <p className="text-2xl font-bold text-emerald-950 mt-1">
                  ${Number(data.initial_investment || 50000).toLocaleString()} {currency}
                </p>
                <p className="text-xs text-emerald-700 mt-1">Foundational pre-seed runway</p>
              </div>
              <div className="p-4 bg-amber-50 rounded-xl border border-amber-100">
                <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wider">Monthly Burn Rate</span>
                <p className="text-2xl font-bold text-amber-950 mt-1">
                  ${Number(data.monthly_expenses || 8500).toLocaleString()} {currency}
                </p>
                <p className="text-xs text-amber-700 mt-1">Estimated monthly overhead</p>
              </div>
              <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                <span className="text-[11px] font-bold text-blue-800 uppercase tracking-wider">Break-Even Horizon</span>
                <p className="text-2xl font-bold text-blue-950 mt-1">
                  {data.break_even?.months || "Month 14"}
                </p>
                <p className="text-xs text-blue-700 mt-1">{data.break_even?.customers_required || "180 paying accounts"}</p>
              </div>
            </div>

            {/* 3-Year Scenarios */}
            {data.scenarios && (
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
                <div className="p-3.5 bg-slate-50 border-b border-slate-200 font-bold text-xs text-slate-800 flex items-center justify-between">
                  <span>3-Year Pro-Forma Revenue Scenarios</span>
                  <Badge variant="brand">Dynamic Quantitative Model</Badge>
                </div>
                <div className="p-3.5 space-y-2.5 text-xs">
                  {Object.entries(data.scenarios).map(([key, val]: any) => (
                    <div key={key} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200/60 gap-2">
                      <span className="font-bold capitalize text-slate-900 text-sm">{key} Growth</span>
                      <div className="flex items-center gap-4 text-xs">
                        <span className="text-slate-600">Year 1: <strong>${Number(val.year_1_revenue || val.y1 || 45000).toLocaleString()}</strong></span>
                        <span className="text-slate-600">Year 2: <strong>${Number(val.year_2_revenue || val.y2 || 190000).toLocaleString()}</strong></span>
                        <span className="text-emerald-700 font-bold">Year 3: <strong>${Number(val.year_3_revenue || val.y3 || 680000).toLocaleString()}</strong></span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      }}
    />
  );
}
