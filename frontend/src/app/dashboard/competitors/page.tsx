"use client";

import React from "react";
import { AgentPageView } from "@/components/agents/AgentPageView";
import { Users2, Target, Lightbulb } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

export default function CompetitorsPage() {
  return (
    <AgentPageView
      agentKey="competitor_analysis"
      moduleTitle="Competitor Intelligence"
      agentName="Competitor Intelligence Agent"
      tagline="Autonomous Competitor Benchmarking & Strategic Moats"
      icon={Users2}
      overview="Identifies direct and indirect competitors, maps product feature gaps, audits pricing tiers, and formulates sustainable competitive differentiation."
      inputs={[
        "Target startup product and unique value proposition",
        "Target customer segment and geographical operating market",
        "Competitor names or key industry search queries",
      ]}
      plannedOutputs={[
        "Direct vs indirect competitor landscape matrix",
        "Feature-by-feature competitive benchmarking grid",
        "Identified market gaps and underserved buyer pain points",
        "Strategic moat and differentiation roadmap",
      ]}
      renderResult={(data, sources) => {
        return (
          <div className="space-y-6">
            {data.research_status === "partial" && <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950"><strong>Evidence unavailable:</strong> {data.research_message}</div>}
            <div className="bg-slate-50 p-5 rounded-xl border border-slate-200">
              <h3 className="font-bold text-slate-900 text-sm mb-1 flex items-center gap-2">
                <Users2 className="w-4 h-4 text-brand-600" />
                Competitive Landscape Summary
              </h3>
              <p className="text-slate-700 leading-relaxed text-xs">{data.competitor_overview}</p>
            </div>

            {/* Direct Competitor Matrix */}
            {data.direct_competitors && data.direct_competitors.length > 0 && (
              <div>
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-2.5">
                  Direct Competitors Matrix
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {data.direct_competitors.map((comp: any, i: number) => (
                    <div key={i} className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900 text-sm">{comp.name}</span>
                        <Badge variant="secondary">{comp.pricing || "Pricing not found"}</Badge>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{comp.description}</p>
                      <div className="pt-2 border-t border-slate-100 flex flex-col gap-1 text-[11px]">
                        <span className="text-emerald-700"><strong>Advantage:</strong> {Array.isArray(comp.strengths) ? comp.strengths.join("; ") : comp.strengths || comp.moat || "Not established from sources"}</span>
                        <span className="text-amber-700"><strong>Vulnerability:</strong> {Array.isArray(comp.weaknesses) ? comp.weaknesses.join("; ") : comp.weaknesses || "Not established from sources"}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Differentiation & Market Gaps */}
            {data.comparison?.length > 0 && (
              <section>
                <h4 className="mb-3 text-base font-semibold text-slate-900">Feature comparison</h4>
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full min-w-[600px] text-left text-sm">
                    <thead className="bg-slate-50 text-slate-700"><tr><th className="p-3">Capability</th><th className="p-3">Your startup</th><th className="p-3">Competitor 1</th><th className="p-3">Competitor 2</th></tr></thead>
                    <tbody>{data.comparison.map((row: any, index: number) => <tr key={index} className="border-t border-slate-200"><td className="p-3 font-medium">{row.feature}</td><td className="p-3">{row.us}</td><td className="p-3">{row.comp1}</td><td className="p-3">{row.comp2}</td></tr>)}</tbody>
                  </table>
                </div>
              </section>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {data.market_gaps && (
                <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/40 space-y-2">
                  <h5 className="font-bold text-amber-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <Lightbulb className="w-4 h-4 text-amber-600" />
                    Market Inefficiencies & Gaps
                  </h5>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {data.market_gaps.map((gap: string, i: number) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-amber-600 font-bold">•</span>
                        <span>{gap}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {data.differentiation_strategy && (
                <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40 space-y-2">
                  <h5 className="font-bold text-emerald-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <Target className="w-4 h-4 text-emerald-600" />
                    Defensible Moat Playbook
                  </h5>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {data.differentiation_strategy.map((diff: string, i: number) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-emerald-600 font-bold">•</span>
                        <span>{diff}</span>
                      </li>
                    ))}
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
