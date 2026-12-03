"use client";

import React from "react";
import { AgentPageView } from "@/components/agents/AgentPageView";
import { ShieldAlert, AlertTriangle } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

export default function RiskAnalysisPage() {
  return (
    <AgentPageView
      agentKey="risk_analysis"
      moduleTitle="Risk Analysis & Safeguards"
      agentName="Risk Assessor Agent"
      tagline="Pre-Mortem Failure Mode Audit & Vulnerability Safeguards"
      icon={ShieldAlert}
      overview="Audits startup vulnerabilities across regulatory, technical, market timing, competition, and founder execution vectors, assigning severity scores and actionable safeguards."
      inputs={[
        "Business model and geographical regulatory context",
        "Target customer data sensitivity and compliance requirements",
        "Competitor moats and dependency bottlenecks",
      ]}
      plannedOutputs={[
        "Multi-dimensional Risk Matrix categorized by severity and probability",
        "Pre-mortem failure mode analysis and early warning indicators",
        "Prioritized risk mitigation action items and contingency plans",
        "Regulatory and IP compliance audit checklist",
      ]}
      renderResult={(data) => {
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Overall Risk Rating</h3>
                <p className="text-xs text-slate-600 mt-0.5">Automated assessment across legal, market, operational & financial vectors</p>
              </div>
              <Badge
                variant={data.overall_risk_level === "High" ? "danger" : data.overall_risk_level === "Low" ? "success" : "warning"}
                className="text-xs px-3 py-1 font-bold"
              >
                {data.overall_risk_level || "Medium"} Risk Profile
              </Badge>
            </div>

            {/* Risk Items */}
            {data.risks && (
              <div className="space-y-3">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
                  Vulnerability Matrix & Actionable Safeguards
                </h4>
                {data.risks.map((r: any, i: number) => (
                  <div key={i} className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4 text-amber-500" />
                        {r.risk || r.hazard || r.title}
                      </span>
                      <Badge variant={r.severity === "High" ? "danger" : "secondary"} className="text-[10px]">
                        {r.severity || "Medium"} Severity
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      <strong className="text-slate-800">Safeguard Strategy:</strong> {r.mitigation || r.safeguard}
                    </p>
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
