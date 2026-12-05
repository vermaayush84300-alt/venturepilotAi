"use client";

import React from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  TrendingUp,
  Users2,
  PieChart,
  DollarSign,
  ShieldAlert,
  CheckCircle2,
  Presentation,
  Milestone,
  RotateCw,
  Eye,
  Check,
  Clock,
  AlertTriangle,
  Play,
  Cpu,
} from "lucide-react";

interface AgentStatusMap {
  [agentName: string]: "waiting" | "running" | "completed" | "partial" | "failed";
}

interface AgentTopologyGridProps {
  agentStatuses: AgentStatusMap;
  results: Record<string, any>;
  onSelectAgent: (agentKey: string) => void;
  onRetryAgent: (agentKey: string) => void;
  isOverallRunning: boolean;
}

interface AgentDef {
  key: string;
  name: string;
  role: string;
  step: string;
  icon: any;
  parallelBranch?: string;
}

const AGENTS: AgentDef[] = [
  {
    key: "market_research",
    name: "Market Research Agent",
    role: "TAM/SAM/SOM Sizing & Industry Macro Analysis",
    step: "Step 1 • Parallel Fan-Out",
    icon: TrendingUp,
  },
  {
    key: "competitor_analysis",
    name: "Competitor Intelligence Agent",
    role: "Direct Competitor Benchmarking & Moat Identification",
    step: "Step 1 • Parallel Fan-Out",
    icon: Users2,
  },
  {
    key: "business_model",
    name: "Business Strategist Agent",
    role: "Monetization Architecture & Value Proposition",
    step: "Step 2 • Fan-In Synthesis",
    icon: PieChart,
  },
  {
    key: "financial_analysis",
    name: "Financial Intelligence Agent",
    role: "3-Year Projections, Burn Rate & Break-Even Modeling",
    step: "Step 3 • Quantitative Simulation",
    icon: DollarSign,
  },
  {
    key: "risk_analysis",
    name: "Risk Assessor Agent",
    role: "Pre-Mortem Failure Mode & Safeguard Matrix",
    step: "Step 4 • Vulnerability Audit",
    icon: ShieldAlert,
  },
  {
    key: "validation_analysis",
    name: "Validation & Feasibility Agent",
    role: "Customer Discovery Script & Lean MVP Experiments",
    step: "Step 5 • Empirical Testing",
    icon: CheckCircle2,
  },
  {
    key: "pitch_outline",
    name: "Investor Pitch Architect",
    role: "12-Slide Venture Capital Narrative & Pitch Deck",
    step: "Step 6 • Parallel Fan-Out",
    icon: Presentation,
  },
  {
    key: "execution_roadmap",
    name: "Roadmap Planner Agent",
    role: "90-Day Operational Milestones & Sprint Backlog",
    step: "Step 6 • Parallel Fan-Out",
    icon: Milestone,
  },
];

export function AgentTopologyGrid({
  agentStatuses,
  results,
  onSelectAgent,
  onRetryAgent,
  isOverallRunning,
}: AgentTopologyGridProps) {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "running":
        return (
          <Badge variant="brand" className="animate-pulse gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-ping" />
            Analyzing...
          </Badge>
        );
      case "completed":
        return (
          <Badge variant="success" className="gap-1">
            <Check className="w-3 h-3" />
            Completed
          </Badge>
        );
      case "failed":
        return (
          <Badge variant="danger" className="gap-1">
            <AlertTriangle className="w-3 h-3" />
            Failed
          </Badge>
        );
      case "partial":
        return <Badge variant="warning" className="gap-1"><AlertTriangle className="w-3 h-3" />Needs sources</Badge>;
      default:
        return (
          <Badge variant="secondary" className="gap-1 text-slate-400">
            <Clock className="w-3 h-3" />
            Waiting
          </Badge>
        );
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-brand-600" />
            Autonomous Agent Topology (LangGraph StateGraph)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Eight specialized autonomous agents running in choreographed parallel and sequential pipelines
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {AGENTS.map((agent) => {
          const Icon = agent.icon;
          const status = agentStatuses[agent.key] || "waiting";
          const hasOutput = Boolean(results[agent.key]);

          const cardBorder =
            status === "running"
              ? "border-brand-500 ring-2 ring-brand-100 bg-brand-50/20"
              : status === "completed"
              ? "border-emerald-200 bg-emerald-50/10"
              : status === "failed"
              ? "border-rose-300 bg-rose-50/20"
              : status === "partial"
              ? "border-amber-300 bg-amber-50/20"
              : "border-slate-200 bg-white hover:border-slate-300";

          return (
            <div
              key={agent.key}
              className={`rounded-xl border p-4 shadow-xs transition flex flex-col justify-between ${cardBorder}`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      status === "running"
                        ? "bg-brand-600 text-white animate-spin"
                        : status === "completed"
                        ? "bg-emerald-100 text-emerald-700"
                        : status === "failed"
                        ? "bg-rose-100 text-rose-700"
                        : status === "partial"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>{getStatusBadge(status)}</div>
                </div>

                <span className="text-[10px] font-bold tracking-wider uppercase text-slate-400 block mb-1">
                  {agent.step}
                </span>

                <h4 className="font-bold text-slate-900 text-sm leading-snug">
                  {agent.name}
                </h4>

                <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                  {agent.role}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                {hasOutput ? (
                  <div className="grid w-full gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full text-xs font-semibold text-brand-600 border-brand-200 hover:bg-brand-50"
                      onClick={() => onSelectAgent(agent.key)}
                    >
                      <Eye className="w-3.5 h-3.5 mr-1" />
                      View Output
                    </Button>
                    {status === "partial" && <Button size="sm" variant="secondary" className="w-full text-xs" onClick={() => onRetryAgent(agent.key)} disabled={isOverallRunning}><RotateCw className="w-3.5 h-3.5 mr-1" />Retry after adding sources</Button>}
                  </div>
                ) : status === "failed" || status === "partial" ? (
                  <Button
                    size="sm"
                    variant={status === "failed" ? "danger" : "secondary"}
                    className="w-full text-xs"
                    onClick={() => onRetryAgent(agent.key)}
                    disabled={isOverallRunning}
                  >
                    <RotateCw className="w-3.5 h-3.5 mr-1" />
                    Retry Agent
                  </Button>
                ) : (
                  <span className="text-[11px] text-slate-400 italic">
                    {status === "running" ? "Agent active..." : "Queued in workflow"}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
