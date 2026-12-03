"use client";

import React from "react";
import { AgentPageView } from "@/components/agents/AgentPageView";
import { Milestone, Check, Clock } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

export default function ExecutionRoadmapPage() {
  return (
    <AgentPageView
      agentKey="execution_roadmap"
      moduleTitle="Execution Roadmap Planner"
      agentName="Roadmap Planner Agent"
      tagline="Phased 90-Day Operational Milestones & Sprint Backlog"
      icon={Milestone}
      overview="Converts strategy into execution by creating a structured 90-day milestone roadmap, engineering sprints, hiring sequences, and operational deliverables."
      inputs={[
        "Target MVP launch date and founder bandwidth",
        "Key tech stack selections and engineering complexity",
        "Primary regulatory milestones or third-party dependencies",
      ]}
      plannedOutputs={[
        "90-day Gantt milestone schedule with critical path",
        "Sprint-by-sprint task backlog categorized by priority and role",
        "Pre-launch checklist and key performance indicators",
        "Resource allocation and contractor budget breakdown",
      ]}
      renderResult={(data) => {
        return (
          <div className="space-y-6">
            <div className="bg-slate-50 p-5 rounded-xl border border-slate-200">
              <h3 className="font-bold text-slate-900 text-sm mb-1 flex items-center gap-2">
                <Milestone className="w-4 h-4 text-brand-600" />
                {data.roadmap_title || "90-Day Execution Sprint Roadmap"}
              </h3>
              <p className="text-slate-600 text-xs">
                Sequenced operational sprints to achieve problem-solution validation and first customer traction.
              </p>
            </div>

            {/* Milestones */}
            {data.milestones && (
              <div className="space-y-3">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
                  Phased Sprint Milestones
                </h4>
                {data.milestones.map((m: any, i: number) => (
                  <div key={i} className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-sm">{m.title}</span>
                      <Badge variant="brand">{m.days_range || `Days ${i * 30 + 1}-${(i + 1) * 30}`}</Badge>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{m.description}</p>
                    {m.deliverables && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {m.deliverables.map((d: string, j: number) => (
                          <Badge key={j} variant="secondary" className="text-xs">
                            ✓ {d}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Tasks */}
            {data.tasks && (
              <div>
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-2.5">
                  Priority Backlog Tasks
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {data.tasks.map((t: any, i: number) => (
                    <div key={i} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900">{t.title}</span>
                        <Badge variant={t.priority === "High" ? "danger" : "secondary"} className="text-[10px]">
                          {t.priority || "Medium"}
                        </Badge>
                      </div>
                      <p className="text-slate-500 text-xs">{t.description}</p>
                      <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-400">
                        <span>Role: {t.suggested_role || "Founder"}</span>
                        <span>•</span>
                        <span>Est: {t.estimated_duration || "1-2 weeks"}</span>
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
