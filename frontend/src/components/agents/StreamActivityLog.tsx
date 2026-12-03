"use client";

import React, { useEffect, useRef } from "react";
import { AnalysisStreamEvent } from "@/types";
import { Terminal, Activity, CheckCircle2, AlertCircle, Clock } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

interface StreamActivityLogProps {
  events: AnalysisStreamEvent[];
  isRunning: boolean;
}

export function StreamActivityLog({ events, isRunning }: StreamActivityLogProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [events]);

  const formatAgentName = (agentName: string) => {
    switch (agentName) {
      case "orchestrator": return "Orchestrator";
      case "context_analyzer": return "Context Analyzer";
      case "market_research": return "Market Research";
      case "competitor_analysis": return "Competitor Intel";
      case "business_model": return "Business Strategist";
      case "financial_analysis": return "Financial Modeler";
      case "risk_analysis": return "Risk Assessor";
      case "validation_analysis": return "Customer Validator";
      case "pitch_outline": return "Pitch Architect";
      case "execution_roadmap": return "Roadmap Planner";
      default: return agentName;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "running":
        return <span className="inline-flex items-center text-[10px] font-semibold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">RUNNING</span>;
      case "completed":
        return <span className="inline-flex items-center text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">DONE</span>;
      case "failed":
        return <span className="inline-flex items-center text-[10px] font-semibold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">FAILED</span>;
      default:
        return <span className="inline-flex items-center text-[10px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">WAITING</span>;
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-900 text-slate-100 shadow-xs flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-brand-400" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Multi-Agent Real-Time Execution Log
          </span>
        </div>
        <div className="flex items-center gap-2">
          {isRunning ? (
            <span className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              Live Stream Active
            </span>
          ) : (
            <span className="text-[11px] text-slate-500 font-medium flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {events.length > 0 ? "Stream Closed" : "Ready"}
            </span>
          )}
        </div>
      </div>

      {/* Log Body */}
      <div
        ref={containerRef}
        className="p-3.5 space-y-2 text-xs font-mono overflow-y-auto max-h-[360px] sm:max-h-[420px] scrollbar-thin scrollbar-thumb-slate-700"
      >
        {events.length === 0 ? (
          <div className="py-12 text-center text-slate-500 space-y-2">
            <Activity className="w-6 h-6 mx-auto opacity-40 animate-pulse" />
            <p className="text-xs">Awaiting workflow trigger. Click &quot;Launch Multi-Agent Analysis&quot; to begin.</p>
          </div>
        ) : (
          events.map((ev, index) => {
            const timeStr = ev.timestamp
              ? new Date(ev.timestamp).toLocaleTimeString()
              : new Date().toLocaleTimeString();
            return (
              <div
                key={index}
                className="flex items-start gap-2.5 py-1 px-1.5 rounded hover:bg-slate-800/50 transition-colors leading-relaxed"
              >
                <span className="text-[10px] text-slate-500 shrink-0 font-mono mt-0.5">
                  [{timeStr}]
                </span>
                <span className="shrink-0 text-brand-300 font-bold text-[11px]">
                  {formatAgentName(ev.agent_name)}:
                </span>
                <span className="shrink-0">{getStatusBadge(ev.status)}</span>
                <span className="text-slate-300 break-words flex-1 text-[11px]">
                  {ev.message}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
