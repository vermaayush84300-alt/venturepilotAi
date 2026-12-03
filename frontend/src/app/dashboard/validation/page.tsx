"use client";

import React from "react";
import { AgentPageView } from "@/components/agents/AgentPageView";
import { CheckCircle2, FlaskConical, MessageSquare } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

export default function ValidationPage() {
  return (
    <AgentPageView
      agentKey="validation_analysis"
      moduleTitle="Customer Validation & Feasibility"
      agentName="Validation & Feasibility Agent"
      tagline="Autonomous Customer Discovery & Lean MVP Experimentation"
      icon={CheckCircle2}
      overview="Simulates Ideal Customer Profiles (ICPs), generates tailored Mom-Test interview questions, and designs lean, high-velocity MVP validation experiments."
      inputs={[
        "Target customer segment and core problem thesis",
        "Assumed willingness to pay and buying trigger",
        "Technical prototype readiness and resource budget",
      ]}
      plannedOutputs={[
        "Synthetic ICP interview simulation results and sentiment scores",
        "The Mom Test customer discovery interview question script",
        "3 high-impact lean MVP experiment designs with success metrics",
        "Feasibility scorecard across problem, market, and tech fit",
      ]}
      renderResult={(data) => {
        return (
          <div className="space-y-6">
            <div className="bg-emerald-50/50 p-5 rounded-xl border border-emerald-100">
              <h3 className="font-bold text-emerald-950 text-sm mb-1 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Problem-Solution Fit Feasibility
              </h3>
              <p className="text-slate-700 leading-relaxed text-xs">{data.feasibility_summary || data.problem_solution_fit}</p>
            </div>

            {/* Discovery Questions */}
            {data.customer_interview_questions && (
              <div>
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-brand-600" />
                  The Mom-Test Customer Discovery Script
                </h4>
                <div className="space-y-2">
                  {data.customer_interview_questions.map((q: any, i: number) => (
                    <div key={i} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-800 flex items-start gap-2.5">
                      <span className="font-bold text-brand-600 shrink-0">Q{i+1}:</span>
                      <div>
                        <p className="font-semibold">{typeof q === "string" ? q : q.question}</p>
                        {q.target_insight && (
                          <p className="text-slate-500 text-[11px] mt-0.5">Target Hypothesis: {q.target_insight}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Lean MVP Experiments */}
            {data.mvp_experiments && (
              <div>
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                  <FlaskConical className="w-3.5 h-3.5 text-amber-500" />
                  Recommended Rapid MVP Experiments
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {data.mvp_experiments.map((exp: any, i: number) => (
                    <div key={i} className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs text-xs space-y-1.5">
                      <span className="font-bold text-slate-900">{exp.experiment_name || exp.title || `Experiment ${i+1}`}</span>
                      <p className="text-slate-600 text-xs leading-relaxed">{exp.description || exp.hypothesis}</p>
                      <div className="pt-2 text-[11px] text-emerald-700 font-semibold border-t border-slate-100">
                        Success Threshold: {exp.success_metric || "25% sign-up conversion"}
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
