"use client";

import React from "react";
import { AgentPageView } from "@/components/agents/AgentPageView";
import { Presentation, Sparkles, Layers } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

export default function PitchDeckPage() {
  return (
    <AgentPageView
      agentKey="pitch_outline"
      moduleTitle="Investor Pitch Narrative"
      agentName="Investor Pitch Architect"
      tagline="12-Slide Venture Capital Narrative & Pitch Deck"
      icon={Presentation}
      overview="Transforms all market, financial, and product intelligence into an investor-ready 10-12 slide narrative optimized for angel, pre-seed, and venture capital pitches."
      inputs={[
        "Target investor profile (Angel, Pre-Seed, Accelerators)",
        "Core traction metrics and capital ask requirement",
        "Unique insight and founder narrative archetype",
      ]}
      plannedOutputs={[
        "Slide-by-slide narrative structure (Problem, Solution, TAM, Business Model)",
        "Key punchy talking points for each slide",
        "Visual design recommendations and chart layout guidelines",
        "Common investor objections and preemptive counter-arguments",
      ]}
      renderResult={(data) => {
        return (
          <div className="space-y-6">
            <div className="bg-slate-900 text-white p-5 rounded-2xl flex items-center justify-between shadow-sm">
              <div>
                <span className="text-[11px] font-bold text-brand-300 uppercase tracking-wider">Venture Capital Presentation</span>
                <h3 className="text-lg font-bold mt-0.5">{data.deck_title || "Venture Investment Presentation"}</h3>
              </div>
              <Badge variant="brand">{data.slides?.length || 10} Formatted Slides</Badge>
            </div>

            {data.slides && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {data.slides.map((slide: any, i: number) => (
                  <div key={i} className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs space-y-2 text-xs">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <span className="font-bold text-brand-600">Slide {slide.slide_number || i+1}</span>
                      <span className="font-bold text-slate-900">{slide.title}</span>
                    </div>
                    <ul className="space-y-1.5 text-slate-600 text-xs pt-1">
                      {slide.key_points?.map((pt: string, j: number) => (
                        <li key={j} className="flex items-start gap-1.5">
                          <span className="text-brand-500 font-bold">•</span>
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                    {slide.visual_suggestion && (
                      <p className="text-[11px] text-slate-400 italic pt-2 border-t border-slate-100">
                        Slide Visual: {slide.visual_suggestion}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      }}
    />
  );
}
