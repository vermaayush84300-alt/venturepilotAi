"use client";

import React from "react";
import { AgentPageView } from "@/components/agents/AgentPageView";
import { PieChart, DollarSign, Layers } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

export default function BusinessModelPage() {
  return (
    <AgentPageView
      agentKey="business_model"
      moduleTitle="Business Model Architecture"
      agentName="Business Strategist Agent"
      tagline="Autonomous Unit Economics & Revenue Strategy Modeling"
      icon={PieChart}
      overview="Architects monetization channels, pricing sensitivity tiers, customer acquisition funnels, and unit economics to establish a defensible business model."
      inputs={[
        "Target product features and problem solution fit",
        "Estimated customer lifetime and transaction volume",
        "Willingness to pay benchmarks from competitor intelligence",
      ]}
      plannedOutputs={[
        "9-box Lean Business Model Canvas breakdown",
        "Tiered pricing matrix and monetization streams",
        "Customer Lifetime Value (LTV) and CAC ratio projections",
        "Primary cost drivers and gross margin estimates",
      ]}
      renderResult={(data) => {
        return (
          <div className="space-y-6">
            <div className="bg-indigo-50/60 p-5 rounded-xl border border-indigo-100">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-indigo-700 uppercase tracking-wider">Business Model Archetype</span>
                <Badge variant="brand">{data.business_model_type || "SaaS + Platform"}</Badge>
              </div>
              <h3 className="font-bold text-slate-900 text-base mb-1">Core Value Proposition</h3>
              <p className="text-slate-700 text-xs leading-relaxed">{data.value_proposition}</p>
            </div>

            {/* Revenue Streams */}
            {data.revenue_streams && (
              <div>
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-2.5">
                  Monetization Channels
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {data.revenue_streams.map((rev: any, i: number) => (
                    <div key={i} className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900 text-xs">{rev.stream_name || rev.name}</span>
                        {rev.estimated_share && (
                          <Badge variant="secondary" className="text-[10px]">{rev.estimated_share}</Badge>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{rev.pricing_model || rev.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Cost Structure & Pricing */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {data.pricing_strategy && (
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                  <h5 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Pricing Strategy</h5>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {Array.isArray(data.pricing_strategy) ? (
                      data.pricing_strategy.map((p: any, i: number) => {
                        const label = typeof p === "string"
                          ? p
                          : [p.tier || p.name, p.price || p.fee || p.details || p.rate].filter(Boolean).join(": ");
                        return label ? <li key={i} className="flex items-start gap-1.5 text-sm"><span className="text-brand-600 font-bold">•</span><span>{label}</span></li> : null;
                      })
                    ) : (
                      <li>{JSON.stringify(data.pricing_strategy)}</li>
                    )}
                  </ul>
                </div>
              )}

              {data.cost_structure && (
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                  <h5 className="font-bold text-slate-900 text-xs uppercase tracking-wider">Primary Cost Structure</h5>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {Array.isArray(data.cost_structure) ? (
                      data.cost_structure.map((c: any, i: number) => {
                        const label = typeof c === "string"
                          ? c
                          : [c.cost_driver || c.name || c.category, c.nature || c.details || c.percent].filter(Boolean).join(": ");
                        return label ? <li key={i} className="flex items-start gap-1.5 text-sm"><span className="text-slate-400 font-bold">•</span><span>{label}</span></li> : null;
                      })
                    ) : (
                      <li>{JSON.stringify(data.cost_structure)}</li>
                    )}
                  </ul>
                </div>
              )}
            </div>
          </div>
        );
      }}
    />
  );
}
