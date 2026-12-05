"use client";

import React, { useEffect, useState, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/services/api";
import { Project, AnalysisRunData, AnalysisStreamEvent } from "@/types";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import { AgentTopologyGrid } from "@/components/agents/AgentTopologyGrid";
import { StreamActivityLog } from "@/components/agents/StreamActivityLog";
import { ExecutiveBlueprintView } from "@/components/agents/ExecutiveBlueprintView";
import { AgentDetailModal } from "@/components/agents/AgentDetailModal";
import { InteractiveWorkflowFlowchart } from "@/components/agents/InteractiveWorkflowFlowchart";
import {
  Sparkles,
  Play,
  RotateCw,
  Cpu,
  Layers,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Building2,
  Compass,
  FileText,
  Activity,
  Zap,
  FlaskConical,
  Clock,
  ExternalLink,
} from "lucide-react";

const AGENT_NAME_MAP: Record<string, string> = {
  market_research: "Market Research Agent",
  competitor_analysis: "Competitor Intelligence Agent",
  business_model: "Business Strategist Agent",
  financial_analysis: "Financial Intelligence Agent",
  risk_analysis: "Risk Assessor Agent",
  validation_analysis: "Validation & Feasibility Agent",
  pitch_outline: "Investor Pitch Architect",
  execution_roadmap: "Roadmap Planner Agent",
};

function WorkspaceContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { success, error: toastError, info } = useToast();

  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [isLoadingProjects, setIsLoadingProjects] = useState(true);

  // Analysis State
  const [analysisId, setAnalysisId] = useState<string | null>(null);
  const [status, setStatus] = useState<"none" | "running" | "completed" | "partial" | "failed">("none");
  const [progress, setProgress] = useState(0);
  const [mode, setMode] = useState<"live" | "demo">("live");
  const [agentStatuses, setAgentStatuses] = useState<Record<string, "waiting" | "running" | "completed" | "partial" | "failed">>({
    market_research: "waiting",
    competitor_analysis: "waiting",
    business_model: "waiting",
    financial_analysis: "waiting",
    risk_analysis: "waiting",
    validation_analysis: "waiting",
    pitch_outline: "waiting",
    execution_roadmap: "waiting",
  });
  const [results, setResults] = useState<Record<string, any>>({});
  const [sources, setSources] = useState<any[]>([]);
  const [streamEvents, setStreamEvents] = useState<AnalysisStreamEvent[]>([]);

  // Navigation tab
  const [activeTab, setActiveTab] = useState<"flowchart" | "cockpit" | "blueprint" | "sources">("flowchart");

  // Selected agent for modal
  const [selectedModalAgent, setSelectedModalAgent] = useState<string | null>(null);

  // Stream unsubscriber ref
  const unsubscribeStreamRef = useRef<(() => void) | null>(null);

  // Load Projects on Mount
  useEffect(() => {
    async function loadProjects() {
      setIsLoadingProjects(true);
      try {
        const list = await api.getProjects();
        setProjects(list);

        const queryProjId = searchParams.get("projectId") || searchParams.get("project");
        if (queryProjId && list.some((p) => p.id === queryProjId)) {
          setSelectedProjectId(queryProjId);
        } else if (list.length > 0) {
          setSelectedProjectId(list[0].id);
        }
      } catch (err: any) {
        toastError(err.message || "Failed to load projects.");
      } finally {
        setIsLoadingProjects(false);
      }
    }
    loadProjects();

    return () => {
      if (unsubscribeStreamRef.current) {
        unsubscribeStreamRef.current();
      }
    };
  }, [searchParams, toastError]);

  // Load latest analysis when selectedProjectId changes
  useEffect(() => {
    if (!selectedProjectId) return;

    async function loadLatest() {
      try {
        const latest = await api.getLatestAnalysis(selectedProjectId);
        if (latest && latest.analysis_id && latest.status !== "none") {
          setAnalysisId(latest.analysis_id);
          setStatus(latest.status as any);
          setProgress(latest.progress || 0);
          setMode(latest.mode || "live");

          // Load results and agents
          const fullData = await api.getAnalysisResults(latest.analysis_id);
          if (fullData.results) {
            setResults(fullData.results);
          }
          if (fullData.sources) {
            setSources(fullData.sources);
          }

          const agentsData = await api.getAnalysisAgents(latest.analysis_id);
          const newMap: Record<string, any> = {};
          Object.entries(agentsData).forEach(([key, val]) => {
            newMap[key] = val.status;
          });
          setAgentStatuses((prev) => ({ ...prev, ...newMap }));

          // If still running, connect stream
          if (latest.status === "running") {
            connectStream(latest.analysis_id);
          }
        } else {
          // Reset
          setAnalysisId(null);
          setStatus("none");
          setProgress(0);
          setResults({});
          setSources([]);
          setStreamEvents([]);
          resetAgentStatuses();
        }
      } catch (err) {
        console.error("Error loading analysis for project:", err);
      }
    }

    loadLatest();
  // connectStream and resetAgentStatuses only call stable state setters and update a ref.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProjectId]);

  const resetAgentStatuses = () => {
    setAgentStatuses({
      market_research: "waiting",
      competitor_analysis: "waiting",
      business_model: "waiting",
      financial_analysis: "waiting",
      risk_analysis: "waiting",
      validation_analysis: "waiting",
      pitch_outline: "waiting",
      execution_roadmap: "waiting",
    });
  };

  const connectStream = (aid: string) => {
    if (unsubscribeStreamRef.current) {
      unsubscribeStreamRef.current();
    }

    const unsub = api.subscribeToAnalysisStream(
      aid,
      (event) => {
        setStreamEvents((prev) => [...prev, event]);

        if (event.agent_name === "orchestrator") {
          setProgress(event.progress);
          if (event.status === "completed" || event.status === "partial" || event.status === "failed") {
            setStatus(event.status);
            // Fetch final results
            api.getAnalysisResults(aid).then((data) => {
              if (data.results) setResults(data.results);
              if (data.sources) setSources(data.sources);
            });
          }
        } else if (event.agent_name && AGENT_NAME_MAP[event.agent_name]) {
          setAgentStatuses((prev) => ({
            ...prev,
            [event.agent_name]: event.status,
          }));
          if (event.progress > 0) {
            setProgress(event.progress);
          }
        }
      },
      () => {
        // Stream completed
        setStatus("completed");
        setProgress(100);
        api.getAnalysisResults(aid).then((data) => {
          if (data.results) setResults(data.results);
          if (data.sources) setSources(data.sources);
        });
      },
      (err) => {
        console.warn("SSE connection closed or error:", err);
      }
    );

    unsubscribeStreamRef.current = unsub;
  };

  const handleStartAnalysis = async () => {
    if (!selectedProjectId) {
      toastError("Please select a startup project to analyze.");
      return;
    }

    setStatus("running");
    setProgress(5);
    resetAgentStatuses();
    setResults({});
    setSources([]);
    setStreamEvents([]);

    try {
      const resp = await api.startAnalysis(selectedProjectId, mode === "demo");
      setAnalysisId(resp.analysis_id);
      success(`Analysis engine launched in ${mode.toUpperCase()} mode!`);
      connectStream(resp.analysis_id);
    } catch (err: any) {
      setStatus("failed");
      toastError(err.message || "Failed to start analysis.");
    }
  };

  const handleRetryAgent = async (agentKey: string) => {
    if (!analysisId) return;
    try {
      info(`Retrying ${AGENT_NAME_MAP[agentKey] || agentKey}...`);
      setAgentStatuses((prev) => ({ ...prev, [agentKey]: "waiting" }));
      await api.retryAgent(analysisId, agentKey);
      connectStream(analysisId);
    } catch (err: any) {
      toastError(err.message || "Retry failed.");
    }
  };

  const selectedProject = projects.find((p) => p.id === selectedProjectId);

  return (
    <div className="space-y-6 pb-20">
      {/* Top Banner / Breadcrumb */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              AI Multi-Agent Intelligence Workspace
            </h1>
            <Badge variant="brand">Phase 2 Engine</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Orchestrate 8 specialized autonomous agents powered by LangGraph StateGraph & Google Gemini
          </p>
        </div>

        {/* Startup Project Picker & Mode Toggle */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Startup Dropdown */}
          <div className="relative">
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              disabled={status === "running"}
              className="text-xs font-semibold bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-800 shadow-xs focus:ring-2 focus:ring-brand-500 focus:outline-hidden disabled:opacity-60 cursor-pointer"
            >
              {projects.length === 0 ? (
                <option value="">No startups found</option>
              ) : (
                projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.startup_name} ({p.industry} • {p.startup_stage})
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Mode Selector Pill */}
          <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
            <button
              onClick={() => setMode("demo")}
              disabled={status === "running"}
              className={`px-2.5 py-1 rounded-md font-semibold transition flex items-center gap-1 ${
                mode === "demo"
                  ? "bg-white text-brand-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <FlaskConical className="w-3.5 h-3.5 text-amber-500" />
              Demo Mode
            </button>
            <button
              onClick={() => setMode("live")}
              disabled={status === "running"}
              className={`px-2.5 py-1 rounded-md font-semibold transition flex items-center gap-1 ${
                mode === "live"
                  ? "bg-white text-brand-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Zap className="w-3.5 h-3.5 text-brand-600" />
              Live Gemini AI
            </button>
          </div>

          {/* Run Analysis Button */}
          <Button
            size="md"
            variant="primary"
            onClick={handleStartAnalysis}
            isLoading={status === "running"}
            disabled={!selectedProjectId || status === "running"}
            className="shadow-xs font-semibold text-xs"
          >
            {status === "running" ? (
              <>Running Multi-Agent Engine...</>
            ) : status === "completed" ? (
              <>
                <RotateCw className="w-3.5 h-3.5 mr-1.5" />
                Re-Run Analysis
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 mr-1.5 fill-current" />
                Launch Multi-Agent Analysis
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Mode Clarification Banner */}
      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs text-slate-600">
        <div className="flex items-center gap-2">
          {mode === "demo" ? (
            <FlaskConical className="w-4 h-4 text-amber-500 shrink-0" />
          ) : (
            <Zap className="w-4 h-4 text-brand-600 shrink-0" />
          )}
          <span>
            {mode === "demo" ? (
              <>
                <strong className="text-slate-800">Demo Mode Active:</strong> Uses a fixed illustrative benchmark dataset. Results are examples, not live research or verified startup data.
              </>
            ) : (
              <>
                <strong className="text-slate-800">Live Gemini Mode Active:</strong> Executes real-time calls to the configured Gemini model and research adapters with structured JSON validation.
              </>
            )}
          </span>
        </div>
        {selectedProject && (
          <Link
            href={`/dashboard/startups/${selectedProject.id}`}
            className="text-brand-600 hover:text-brand-700 font-semibold inline-flex items-center gap-1 shrink-0 ml-4"
          >
            View Startup Profile <ArrowRight className="w-3 h-3" />
          </Link>
        )}
      </div>

      {/* Progress Bar & Status Pill */}
      {(status === "running" || status === "completed" || status === "partial" || progress > 0) && (
        <div className="space-y-2 p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="flex items-center gap-2 text-slate-700">
              {status === "running" ? (
                <>
                  <span className="w-2.5 h-2.5 rounded-full bg-brand-600 animate-ping" />
                  Orchestrator Executing LangGraph Pipeline...
                </>
              ) : status === "completed" ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  All requested agents completed.
                </>
              ) : status === "partial" ? (
                <><AlertCircle className="w-4 h-4 text-amber-600" />Analysis is partial. Check source requirements in agent cards.</>
              ) : (
                <>
                  <AlertCircle className="w-4 h-4 text-rose-600" />
                  Execution Failed or Incomplete
                </>
              )}
            </span>
            <span className="text-brand-600 font-bold">{progress}%</span>
          </div>

          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-500 rounded-full ${
                status === "completed"
                  ? "bg-emerald-500"
                  : status === "partial"
                  ? "bg-amber-500"
                  : status === "failed"
                  ? "bg-rose-500"
                  : "bg-gradient-to-r from-brand-600 to-indigo-500"
              }`}
              style={{ width: `${Math.max(progress, 5)}%` }}
            />
          </div>
        </div>
      )}

      {/* View Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 text-xs font-semibold overflow-x-auto">
        <button
          onClick={() => setActiveTab("flowchart")}
          className={`px-3.5 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
            activeTab === "flowchart"
              ? "bg-indigo-50 text-indigo-700 font-bold border border-indigo-200"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Layers className="w-3.5 h-3.5 text-indigo-600" />
          Live Architecture Flowchart
          <span className="px-1.5 py-0.2 bg-indigo-100 text-indigo-700 rounded text-[9px] font-bold">
            Interactive
          </span>
        </button>

        <button
          onClick={() => setActiveTab("cockpit")}
          className={`px-3.5 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
            activeTab === "cockpit"
              ? "bg-brand-50 text-brand-700 font-bold border border-brand-200"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          Agent Grid & Live Stream
        </button>

        <button
          onClick={() => setActiveTab("blueprint")}
          disabled={Object.keys(results).length === 0}
          className={`px-3.5 py-1.5 rounded-lg transition flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed ${
            activeTab === "blueprint"
              ? "bg-brand-50 text-brand-700 font-bold"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          Executive Founder Blueprint
          {Object.keys(results).length > 0 && (
            <Badge variant="success" className="text-[10px] ml-1">
              Ready
            </Badge>
          )}
        </button>

        {sources.length > 0 && (
          <button
            onClick={() => setActiveTab("sources")}
            className={`px-3.5 py-1.5 rounded-lg transition flex items-center gap-1.5 ${
              activeTab === "sources"
                ? "bg-brand-50 text-brand-700 font-bold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            Citations & Sources ({sources.length})
          </button>
        )}
      </div>

      {/* TAB 0: INTERACTIVE COLORFUL FLOWCHART */}
      {activeTab === "flowchart" && (
        <div className="space-y-6">
          <InteractiveWorkflowFlowchart
            agentStatuses={agentStatuses}
            onSelectAgent={(key) => setSelectedModalAgent(key)}
            onRetryAgent={handleRetryAgent}
          />

          {/* Stream Log Below Flowchart */}
          <StreamActivityLog
            events={streamEvents}
            isRunning={status === "running"}
          />
        </div>
      )}

      {/* TAB 1: COCKPIT & PIPELINE */}
      {activeTab === "cockpit" && (
        <div className="space-y-6">
          {/* Agent Topology Grid */}
          <AgentTopologyGrid
            agentStatuses={agentStatuses}
            results={results}
            onSelectAgent={(key) => setSelectedModalAgent(key)}
            onRetryAgent={handleRetryAgent}
            isOverallRunning={status === "running"}
          />

          {/* Activity Log Stream */}
          <div>
            <StreamActivityLog
              events={streamEvents}
              isRunning={status === "running"}
            />
          </div>
        </div>
      )}

      {/* TAB 2: EXECUTIVE BLUEPRINT */}
      {activeTab === "blueprint" && (
        <ExecutiveBlueprintView
          startupName={selectedProject?.startup_name || "Your Startup"}
          results={results}
          sources={sources}
          mode={mode}
        />
      )}

      {/* TAB 3: SOURCES */}
      {activeTab === "sources" && (
        <div className="space-y-4">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <Compass className="w-4 h-4 text-brand-600" />
            Verified External Research Citations
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {sources.map((s, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <Badge variant="secondary" className="text-[10px] uppercase">
                      {s.agent_name?.replace("_", " ")}
                    </Badge>
                    <span className="text-[10px] text-slate-400">
                      {s.retrieved_at ? new Date(s.retrieved_at).toLocaleDateString() : "Live"}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-xs mt-1">{s.title || "Research Document"}</h4>
                  <p className="text-xs text-slate-500 mt-1">{s.description}</p>
                </div>
                {s.url && (
                  <div className="mt-3 pt-2 border-t border-slate-100">
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-brand-600 hover:text-brand-700 font-semibold inline-flex items-center gap-1"
                    >
                      Visit Citation Source <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal for viewing detailed agent report */}
      {selectedModalAgent && (
        <AgentDetailModal
          isOpen={Boolean(selectedModalAgent)}
          onClose={() => setSelectedModalAgent(null)}
          agentKey={selectedModalAgent}
          agentName={AGENT_NAME_MAP[selectedModalAgent] || selectedModalAgent}
          data={results[selectedModalAgent]}
          sources={sources.filter((s) => s.agent_name === selectedModalAgent)}
          isDemo={mode === "demo"}
        />
      )}
    </div>
  );
}

export default function WorkspacePage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-slate-500 text-sm">
          Loading AI Multi-Agent Workspace...
        </div>
      }
    >
      <WorkspaceContent />
    </Suspense>
  );
}
