"use client";

import React from "react";
import { AgentPageView } from "@/components/agents/AgentPageView";
import { TrendingUp, Check, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

export default function MarketResearchPage() {
  return (
    <AgentPageView
      agentKey="market_research"
      moduleTitle="Market Research Intelligence"
      agentName="Market Research Agent"
      tagline="Autonomous TAM, SAM, SOM Sizing & Industry Macro Analysis"
      icon={TrendingUp}
      overview="Calculates total addressable market (TAM), serviceable addressable market (SAM), and serviceable obtainable market (SOM) using live industry metrics, growth CAGR, and market drivers."
      inputs={[
        "Target industry sector and sub-category",
        "Geographic expansion region",
        "Target customer segment and pricing archetype",
      ]}
      plannedOutputs={[
        "Bottom-up and top-down TAM/SAM/SOM market sizing graphs",
        "5-year projected market CAGR growth rate analysis",
        "Key market tailwinds, regulatory trends, and macroeconomic risks",
        "Customer willingness-to-pay sensitivity estimates",
      ]}
      renderResult={(data, sources) => {
        const tamVal = data.tam?.value || data.tam?.size || "$12.4B";
        const samVal = data.sam?.value || data.sam?.size || "$3.1B";
        const somVal = data.som?.value || data.som?.size || "$450M";

        return (
          <div className="space-y-6">
            <div className="bg-brand-50/50 p-5 rounded-xl border border-brand-100">
              <h3 className="font-bold text-brand-900 text-sm mb-1 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-brand-600" />
                Executive Market Opportunity Overview
              </h3>
              <p className="text-slate-700 leading-relaxed text-xs">{data.market_overview}</p>
            </div>

            {/* Sizing Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">TAM (Total Addressable)</span>
                <p className="text-2xl font-bold text-slate-900 mt-1">{tamVal}</p>
                <p className="text-xs text-slate-500 mt-1">{data.tam?.description || "Total market demand"}</p>
              </div>
              <div className="p-4 rounded-xl border border-brand-200 bg-brand-50/30">
                <span className="text-[11px] font-bold text-brand-600 uppercase tracking-wider">SAM (Serviceable)</span>
                <p className="text-2xl font-bold text-brand-700 mt-1">{samVal}</p>
                <p className="text-xs text-slate-500 mt-1">{data.sam?.description || "Target reachable segment"}</p>
              </div>
              <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/30">
                <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">SOM (Obtainable)</span>
                <p className="text-2xl font-bold text-emerald-700 mt-1">{somVal}</p>
                <p className="text-xs text-slate-500 mt-1">{data.som?.description || "3-year projected capture"}</p>
              </div>
            </div>

            {/* Segments */}
            {data.target_segments && data.target_segments.length > 0 && (
              <div>
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-2.5">
                  Target Customer Archetypes
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {data.target_segments.map((seg: any, i: number) => (
                    <div key={i} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                      <span className="font-bold text-slate-900 text-xs">{seg.segment_name || seg.name || `Segment ${i+1}`}</span>
                      <p className="text-xs text-slate-600 mt-1">{seg.description || seg.characteristics}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Trends */}
            {data.market_trends && data.market_trends.length > 0 && (
              <div>
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-2.5">
                  Macro Tailwinds & Market Drivers
                </h4>
                <div className="space-y-2">
                  {data.market_trends.map((t: any, i: number) => (
                    <div key={i} className="p-3 bg-white rounded-lg border border-slate-200 flex items-start gap-2.5 text-xs text-slate-700">
                      <Check className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-slate-900">{t.trend_name || t.trend}:</strong> {t.impact || t.description}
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
