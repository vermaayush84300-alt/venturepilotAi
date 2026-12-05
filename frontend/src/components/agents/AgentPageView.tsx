"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/services/api";
import { Project } from "@/types";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import {
  ArrowLeft,
  Sparkles,
  Play,
  RotateCw,
  ExternalLink,
  LucideIcon,
  CheckCircle2,
  FileText,
} from "lucide-react";

interface AgentPageViewProps {
  agentKey: string;
  moduleTitle: string;
  agentName: string;
  tagline: string;
  icon: LucideIcon;
  overview: string;
  inputs: string[];
  plannedOutputs: string[];
  wide?: boolean;
  renderResult: (data: any, sources: any[], project?: Project) => React.ReactNode;
}

export function AgentPageView({
  agentKey,
  moduleTitle,
  agentName,
  tagline,
  icon: Icon,
  overview,
  inputs,
  plannedOutputs,
  wide = false,
  renderResult,
}: AgentPageViewProps) {
  const router = useRouter();
  const { error: toastError } = useToast();

  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [agentData, setAgentData] = useState<any>(null);
  const [sources, setSources] = useState<any[]>([]);
  const [analysisId, setAnalysisId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Load Projects
  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const list = await api.getProjects();
        setProjects(list);
        const requestedId = new URLSearchParams(window.location.search).get("projectId");
        const requestedProject = list.find((project) => project.id === requestedId);
        setSelectedProjectId(requestedProject?.id || list[0]?.id || "");
      } catch (err: any) {
        toastError(err.message || "Failed to load projects.");
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [toastError]);

  // When selected project changes, fetch its analysis
  useEffect(() => {
    if (!selectedProjectId) {
      setAgentData(null);
      setSources([]);
      return;
    }

    async function loadAnalysis() {
      try {
        const latest = await api.getLatestAnalysis(selectedProjectId);
        if (latest && latest.analysis_id && latest.status !== "none") {
          setAnalysisId(latest.analysis_id);
          const fullResults = await api.getAnalysisResults(latest.analysis_id);
          if (fullResults.results && fullResults.results[agentKey]) {
            setAgentData(fullResults.results[agentKey]);
          } else {
            setAgentData(null);
          }
          if (fullResults.sources) {
            setSources(fullResults.sources.filter((s: any) => s.agent_name === agentKey));
          }
        } else {
          setAnalysisId(null);
          setAgentData(null);
          setSources([]);
        }
      } catch (err) {
        console.error("Error loading agent data:", err);
        setAgentData(null);
      }
    }

    loadAnalysis();
  }, [selectedProjectId, agentKey]);

  const selectedProject = projects.find((p) => p.id === selectedProjectId);

  const refreshAgent = async () => {
    if (!analysisId) {
      router.push(`/dashboard/workspace?projectId=${selectedProjectId}`);
      return;
    }
    setIsRefreshing(true);
    try {
      await api.retryAgent(analysisId, agentKey);
      router.push(`/dashboard/workspace?projectId=${selectedProjectId}`);
    } catch (err: any) {
      toastError(err.message || "Could not refresh this research.");
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <div className={`${wide ? "max-w-7xl" : "max-w-5xl"} space-y-7 pb-20`}>
      {/* Navigation & Header */}
      <div>
        <Link
          href="/dashboard"
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-800 transition mb-3"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
          Back to Dashboard
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center font-bold shadow-xs">
              <Icon className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                  {moduleTitle}
                </h1>
                <Badge variant="brand">Autonomous Agent</Badge>
              </div>
              <p className="text-xs text-brand-600 font-semibold">{agentName}</p>
            </div>
          </div>

          {/* Project Selector Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Startup:</span>
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="text-xs font-semibold bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-slate-800 shadow-xs focus:ring-2 focus:ring-brand-500 focus:outline-hidden cursor-pointer"
            >
              {projects.length === 0 ? (
                <option value="">No startups found</option>
              ) : (
                projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.startup_name}
                  </option>
                ))
              )}
            </select>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {agentData ? (
        <div className="space-y-6">
          {/* Status Bar */}
          <div className="flex items-center justify-between p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
            <div className="flex items-center gap-2 text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span className="font-semibold text-emerald-900">
                Analysis complete for <strong>{selectedProject?.startup_name}</strong>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="secondary" className="text-sm font-semibold" onClick={refreshAgent} disabled={isRefreshing}>
                <RotateCw className={`mr-1 h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
                {isRefreshing ? "Refreshing…" : "Refresh this analysis"}
              </Button>
              <Link href={`/dashboard/workspace?projectId=${selectedProjectId}`}>
                <Button size="sm" variant="secondary" className="text-xs font-semibold">
                  <FileText className="w-3.5 h-3.5 mr-1" />
                  Full Executive Blueprint
                </Button>
              </Link>
            </div>
          </div>

          {/* Render Customized Agent Output */}
          <div className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200 shadow-xs">
            {renderResult(agentData, sources, selectedProject)}
            {sources.length > 0 && (
              <section className="mt-6 border-t border-slate-200 pt-5">
                <h3 className="mb-3 text-base font-semibold text-slate-900">Research sources</h3>
                <ul className="space-y-2">
                  {sources.map((source: any, index: number) => (
                    <li key={source.url || index} className="rounded-lg border border-slate-200 p-3">
                      {source.url ? (
                        <a className="font-medium text-brand-700 underline" href={source.url} target="_blank" rel="noreferrer">
                          {source.title || source.url}
                        </a>
                      ) : <span className="font-medium text-slate-800">{source.title || "Research source"}</span>}
                      {source.description && <p className="mt-1 text-sm text-slate-600">{source.description}</p>}
                      {source.retrieved_at && <p className="mt-1 text-xs text-slate-500">Retrieved {source.retrieved_at}</p>}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      ) : (
        /* Not yet analyzed for this project */
        <Card className="border-indigo-100 bg-gradient-to-br from-white via-indigo-50/20 to-indigo-50/50">
          <CardContent className="p-8 sm:p-10 space-y-6">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-brand-500 animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-wider text-brand-700">
                Agent Ready in Multi-Agent Workspace
              </span>
            </div>

            <div className="space-y-2 max-w-2xl">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                {tagline}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {overview}
              </p>
            </div>

            {/* Inputs & Outputs Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="p-4 bg-white/80 rounded-xl border border-slate-200/80 shadow-2xs space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                  Agent Inputs
                </span>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {inputs.map((inp, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-brand-600 font-bold">•</span>
                      <span>{inp}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 bg-white/80 rounded-xl border border-slate-200/80 shadow-2xs space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-600 block">
                  Autonomous Outputs
                </span>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {plannedOutputs.map((out, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-emerald-600 font-bold">✓</span>
                      <span>{out}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Action button */}
            <div className="pt-2 flex items-center gap-3">
              <Link href={`/dashboard/workspace?projectId=${selectedProjectId}`}>
                <Button size="md" variant="primary" className="shadow-xs font-semibold text-xs">
                  <Play className="w-3.5 h-3.5 mr-1.5 fill-current" />
                  Launch Multi-Agent Analysis in AI Workspace
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
