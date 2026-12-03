"use client";

import React, { useState } from "react";
import {
  Sparkles,
  TrendingUp,
  Users2,
  PieChart,
  DollarSign,
  ShieldAlert,
  CheckCircle,
  Presentation,
  Milestone,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Clock,
  ArrowRight,
  Maximize2,
  ZoomIn,
  ZoomOut,
  RefreshCw,
  Layers,
} from "lucide-react";

export interface FlowNode {
  id: string;
  name: string;
  stage: string;
  icon: any;
  status: "waiting" | "running" | "completed" | "failed";
  description: string;
  accent: string;
  bgLight: string;
  borderLight: string;
}

interface FlowchartProps {
  agentStatuses: Record<string, any>;
  onSelectAgent?: (agentName: string) => void;
  onRetryAgent?: (agentName: string) => void;
}

export function InteractiveWorkflowFlowchart({
  agentStatuses,
  onSelectAgent,
  onRetryAgent,
}: FlowchartProps) {
  const [zoomLevel, setZoomLevel] = useState(1);

  const getStatus = (key: string): "waiting" | "running" | "completed" | "failed" => {
    const raw = agentStatuses[key]?.status || agentStatuses[key];
    if (raw === "completed") return "completed";
    if (raw === "running") return "running";
    if (raw === "failed") return "failed";
    return "waiting";
  };

  const nodes: FlowNode[] = [
    {
      id: "input",
      name: "Startup Idea Context",
      stage: "Stage 0: Input",
      icon: Sparkles,
      status: "completed",
      description: "User submits target idea, industry, country & founder assumptions",
      accent: "#6366F1",
      bgLight: "bg-indigo-50/70",
      borderLight: "border-indigo-300",
    },
    {
      id: "market_research",
      name: "Market Research Agent",
      stage: "Stage 1: Parallel Research",
      icon: TrendingUp,
      status: getStatus("market_research"),
      description: "TAM / SAM / SOM calculation, consumer trends & growth drivers",
      accent: "#06B6D4",
      bgLight: "bg-cyan-50/70",
      borderLight: "border-cyan-300",
    },
    {
      id: "competitor_analysis",
      name: "Competitor Intelligence",
      stage: "Stage 1: Parallel Research",
      icon: Users2,
      status: getStatus("competitor_analysis"),
      description: "Direct/indirect matrix, moat evaluation & differentiation gaps",
      accent: "#3B82F6",
      bgLight: "bg-blue-50/70",
      borderLight: "border-blue-300",
    },
    {
      id: "business_model",
      name: "Business Model Canvas",
      stage: "Stage 2: Synthesis",
      icon: PieChart,
      status: getStatus("business_model"),
      description: "9-block lean canvas, unit economics & monetizable streams",
      accent: "#8B5CF6",
      bgLight: "bg-purple-50/70",
      borderLight: "border-purple-300",
    },
    {
      id: "financial_analysis",
      name: "Financial Intelligence",
      stage: "Stage 3: Projection",
      icon: DollarSign,
      status: getStatus("financial_analysis"),
      description: "Break-even models, 3-scenario forecasts & burn sensitivity",
      accent: "#10B981",
      bgLight: "bg-emerald-50/70",
      borderLight: "border-emerald-300",
    },
    {
      id: "risk_analysis",
      name: "Risk Analysis Agent",
      stage: "Stage 4: Stress-Testing",
      icon: ShieldAlert,
      status: getStatus("risk_analysis"),
      description: "5x5 severity heatmap, regulatory flags & defensive mitigations",
      accent: "#F59E0B",
      bgLight: "bg-amber-50/70",
      borderLight: "border-amber-300",
    },
    {
      id: "validation_analysis",
      name: "Validation & Feasibility",
      stage: "Stage 5: Experimentation",
      icon: CheckCircle,
      status: getStatus("validation_analysis"),
      description: "Interview script generator, MVP tests & traction metrics",
      accent: "#EC4899",
      bgLight: "bg-pink-50/70",
      borderLight: "border-pink-300",
    },
    {
      id: "pitch_outline",
      name: "Investor Pitch Agent",
      stage: "Stage 6: Output",
      icon: Presentation,
      status: getStatus("pitch_outline"),
      description: "12-slide venture capital pitch deck outline with narrative hook",
      accent: "#F97316",
      bgLight: "bg-orange-50/70",
      borderLight: "border-orange-300",
    },
    {
      id: "execution_roadmap",
      name: "Execution Roadmap Agent",
      stage: "Stage 6: Output",
      icon: Milestone,
      status: getStatus("execution_roadmap"),
      description: "Day 1-30, 31-60, 61-90 milestones, sprint deliverables & KPIs",
      accent: "#14B8A6",
      bgLight: "bg-teal-50/70",
      borderLight: "border-teal-300",
    },
  ];

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Done
          </span>
        );
      case "running":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-100 text-indigo-800 border border-indigo-200 animate-pulse">
            <Loader2 className="w-3 h-3 text-indigo-600 animate-spin" /> Live
          </span>
        );
      case "failed":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-100 text-rose-800 border border-rose-200">
            <AlertCircle className="w-3 h-3 text-rose-600" /> Error
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-500 border border-slate-200">
            <Clock className="w-3 h-3 text-slate-400" /> Waiting
          </span>
        );
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
      {/* Top Toolbar */}
      <div className="px-5 py-3.5 bg-slate-50/80 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-xs">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-900 tracking-tight flex items-center gap-1.5">
              Live Multi-Agent Orchestration Flowchart
              <span className="px-1.5 py-0.2 bg-indigo-100 text-indigo-700 rounded text-[9px] font-bold">
                LangGraph Reactive State
              </span>
            </h3>
            <p className="text-[11px] text-slate-500">
              Parallel execution, conditional routing, and typed state propagation
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl p-1 shadow-xs">
          <button
            onClick={() => setZoomLevel((z) => Math.max(0.7, z - 0.1))}
            className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-lg transition"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-[11px] font-mono px-2 text-slate-600 font-medium">
            {Math.round(zoomLevel * 100)}%
          </span>
          <button
            onClick={() => setZoomLevel((z) => Math.min(1.3, z + 0.1))}
            className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-lg transition"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setZoomLevel(1)}
            className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-lg transition ml-1"
            title="Reset Zoom"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Interactive Graph Surface */}
      <div className="p-6 bg-[#FAFBFD] overflow-x-auto min-h-[460px] flex items-center justify-center relative">
        <div
          style={{ transform: `scale(${zoomLevel})`, transformOrigin: "center center" }}
          className="transition-transform duration-200 flex flex-col items-center gap-6 py-4 w-full max-w-4xl"
        >
          {/* Level 0: Input */}
          <div className="w-full max-w-md">
            <NodeCard node={nodes[0]} onSelect={onSelectAgent} renderBadge={renderStatusBadge} />
          </div>

          {/* Directed Connector Line */}
          <div className="w-0.5 h-6 bg-gradient-to-b from-indigo-500 to-indigo-300 relative">
            <div className="w-2 h-2 rounded-full bg-indigo-500 absolute -bottom-1 -left-[3px]" />
          </div>

          {/* Level 1: Parallel Fan-Out (Market Research & Competitor Intelligence) */}
          <div className="w-full">
            <div className="text-center text-[10px] font-bold text-slate-400 tracking-wider uppercase mb-2">
              ⚡ PARALLEL RESEARCH FAN-OUT
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <NodeCard node={nodes[1]} onSelect={onSelectAgent} renderBadge={renderStatusBadge} />
              <NodeCard node={nodes[2]} onSelect={onSelectAgent} renderBadge={renderStatusBadge} />
            </div>
          </div>

          {/* Fan-In Connector */}
          <div className="w-full flex justify-center items-center relative my-1">
            <div className="h-0.5 w-1/2 bg-slate-300" />
            <div className="absolute top-1/2 -translate-y-1/2 w-0.5 h-6 bg-purple-400">
              <div className="w-2 h-2 rounded-full bg-purple-500 absolute -bottom-1 -left-[3px]" />
            </div>
          </div>

          {/* Level 2: Business Model Canvas */}
          <div className="w-full max-w-md">
            <NodeCard node={nodes[3]} onSelect={onSelectAgent} renderBadge={renderStatusBadge} />
          </div>

          <div className="w-0.5 h-6 bg-gradient-to-b from-purple-400 to-emerald-400 relative">
            <div className="w-2 h-2 rounded-full bg-emerald-500 absolute -bottom-1 -left-[3px]" />
          </div>

          {/* Level 3: Financial Intelligence */}
          <div className="w-full max-w-md">
            <NodeCard node={nodes[4]} onSelect={onSelectAgent} renderBadge={renderStatusBadge} />
          </div>

          <div className="w-0.5 h-6 bg-gradient-to-b from-emerald-400 to-amber-400 relative">
            <div className="w-2 h-2 rounded-full bg-amber-500 absolute -bottom-1 -left-[3px]" />
          </div>

          {/* Level 4: Risk Analysis */}
          <div className="w-full max-w-md">
            <NodeCard node={nodes[5]} onSelect={onSelectAgent} renderBadge={renderStatusBadge} />
          </div>

          <div className="w-0.5 h-6 bg-gradient-to-b from-amber-400 to-pink-400 relative">
            <div className="w-2 h-2 rounded-full bg-pink-500 absolute -bottom-1 -left-[3px]" />
          </div>

          {/* Level 5: Validation & Feasibility */}
          <div className="w-full max-w-md">
            <NodeCard node={nodes[6]} onSelect={onSelectAgent} renderBadge={renderStatusBadge} />
          </div>

          {/* Parallel Fan-Out 2: Pitch & Execution */}
          <div className="w-full flex justify-center items-center relative my-1">
            <div className="h-0.5 w-1/2 bg-slate-300" />
            <div className="absolute top-1/2 -translate-y-1/2 w-0.5 h-6 bg-orange-400">
              <div className="w-2 h-2 rounded-full bg-orange-500 absolute -bottom-1 -left-[3px]" />
            </div>
          </div>

          <div className="w-full">
            <div className="text-center text-[10px] font-bold text-slate-400 tracking-wider uppercase mb-2">
              ⚡ PARALLEL FINAL SYNTHESIS & EXPORT ARTIFACTS
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <NodeCard node={nodes[7]} onSelect={onSelectAgent} renderBadge={renderStatusBadge} />
              <NodeCard node={nodes[8]} onSelect={onSelectAgent} renderBadge={renderStatusBadge} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function NodeCard({
  node,
  onSelect,
  renderBadge,
}: {
  node: FlowNode;
  onSelect?: (id: string) => void;
  renderBadge: (status: string) => React.ReactNode;
}) {
  const Icon = node.icon;
  const isRunning = node.status === "running";

  return (
    <div
      onClick={() => onSelect && onSelect(node.id)}
      className={`p-3.5 rounded-2xl bg-white border ${
        isRunning
          ? "border-indigo-500 ring-2 ring-indigo-500/20 shadow-md animate-pulse"
          : `${node.borderLight} shadow-xs hover:shadow-md`
      } transition duration-200 cursor-pointer group flex flex-col justify-between`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            className={`w-8 h-8 rounded-xl ${node.bgLight} flex items-center justify-center shrink-0 border border-slate-200/50 group-hover:scale-105 transition-transform`}
            style={{ color: node.accent }}
          >
            <Icon className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] font-semibold text-slate-400 block tracking-tight">
              {node.stage}
            </span>
            <h4 className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
              {node.name}
            </h4>
          </div>
        </div>
        <div>{renderBadge(node.status)}</div>
      </div>

      <p className="text-[11px] text-slate-500 mt-2 line-clamp-2 leading-relaxed">
        {node.description}
      </p>

      <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] font-semibold text-indigo-600 group-hover:text-indigo-700">
        <span>Click to inspect payload</span>
        <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
      </div>
    </div>
  );
}
