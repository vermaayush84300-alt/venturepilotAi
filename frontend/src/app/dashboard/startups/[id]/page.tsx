"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/services/api";
import { Project, StartupAnalysisResponse } from "@/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { formatCurrency, formatDate, formatRelativeTime } from "@/lib/utils";
import {
  ArrowLeft,
  Sparkles,
  TrendingUp,
  Users2,
  PieChart,
  DollarSign,
  ShieldAlert,
  CheckCircle,
  Presentation,
  Milestone,
  Copy,
  Trash2,
  Edit,
  Clock,
  Globe2,
  Briefcase,
  AlertCircle,
  Play,
  Cpu,
  Layers,
  Check,
  Building,
} from "lucide-react";

export default function StartupDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { success, error: toastError } = useToast();
  const projectId = params.id as string;

  const [project, setProject] = useState<Project | null>(null);
  const [analysisPreview, setAnalysisPreview] = useState<StartupAnalysisResponse | null>(null);
  const [latestAnalysis, setLatestAnalysis] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Phase 2 Modal
  const [phase2ModalOpen, setPhase2ModalOpen] = useState(false);
  const [selectedAgentInfo, setSelectedAgentInfo] = useState<{
    name: string;
    description: string;
    inputs: string[];
    outputs: string[];
  } | null>(null);

  // Delete modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchProjectData = async () => {
    setIsLoading(true);
    try {
      const [projectData, previewData, latestData] = await Promise.all([
        api.getProject(projectId),
        api.getAnalysisPreview(projectId).catch(() => null),
        api.getLatestAnalysis(projectId).catch(() => null),
      ]);
      setProject(projectData);
      setAnalysisPreview(previewData);
      setLatestAnalysis(latestData);
    } catch (err: any) {
      toastError(err.message || "Failed to load startup details");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (projectId) {
      fetchProjectData();
    }
  }, [projectId]);

  const handleDuplicate = async () => {
    if (!project) return;
    try {
      const dup = await api.duplicateProject(project.id);
      success(`Duplicated as "${dup.startup_name}"`);
      router.push(`/dashboard/startups/${dup.id}`);
    } catch (err: any) {
      toastError(err.message || "Failed to duplicate");
    }
  };

  const confirmDelete = async () => {
    if (!project) return;
    setIsDeleting(true);
    try {
      await api.deleteProject(project.id);
      success("Project removed");
      router.push("/dashboard/startups");
    } catch (err: any) {
      toastError(err.message || "Failed to delete");
    } finally {
      setIsDeleting(false);
    }
  };

  const modules = [
    {
      id: "market-research",
      title: "Market Research",
      agent: "Market Research Agent",
      icon: TrendingUp,
      status: "Ready for Orchestration",
      description: "TAM, SAM, SOM calculations, CAGR market sizing and industry tailwinds.",
      inputs: ["Idea description", "Industry sector", "Geographic region"],
      outputs: ["Market sizing estimates", "Growth trends report", "Market barriers summary"],
    },
    {
      id: "competitors",
      title: "Competitor Analysis",
      agent: "Competitor Analyst Agent",
      icon: Users2,
      status: "Ready for Orchestration",
      description: "Deep competitor quadrant mapping, pricing benchmarks, and defensibility moats.",
      inputs: ["Industry sector", "Product value proposition", "Target audience"],
      outputs: ["Competitor matrix", "Feature gap analysis", "Unfair advantage strategy"],
    },
    {
      id: "business-model",
      title: "Business Model",
      agent: "Business Strategist Agent",
      icon: PieChart,
      status: "Ready for Orchestration",
      description: "Revenue engines, pricing tiers, unit economics, and customer acquisition channels.",
      inputs: ["Business model type", "Target market", "Budget constraints"],
      outputs: ["Pricing matrix", "LTV:CAC estimates", "Sales funnel architecture"],
    },
    {
      id: "financial-planning",
      title: "Financial Planning",
      agent: "Financial Modeler Agent",
      icon: DollarSign,
      status: "Ready for Orchestration",
      description: "36-month P&L model, monthly cash burn, break-even timeline, and capital requirements.",
      inputs: ["Available budget", "Pricing model", "Currency selection"],
      outputs: ["3-year pro-forma financials", "Runway projection", "Funding milestones"],
    },
    {
      id: "risk-analysis",
      title: "Risk Analysis",
      agent: "Risk Assessor Agent",
      icon: ShieldAlert,
      status: "Ready for Orchestration",
      description: "Regulatory vulnerabilities, technical bottlenecks, and pre-mortem scenario mitigations.",
      inputs: ["Industry", "Geographic jurisdiction", "Product category"],
      outputs: ["Risk heat-map", "Compliance checklist", "Pre-mortem contingency plan"],
    },
    {
      id: "validation",
      title: "Customer Validation",
      agent: "Customer Validator Agent",
      icon: CheckCircle,
      status: "Ready for Orchestration",
      description: "Simulated ICP customer interviews, willingness-to-pay tests, and objection handling.",
      inputs: ["Target audience description", "Core value proposition"],
      outputs: ["Simulated user persona profiles", "Problem-solution fit score", "Customer interview scripts"],
    },
    {
      id: "pitch-deck",
      title: "Pitch Deck Narrative",
      agent: "Pitch Deck Architect Agent",
      icon: Presentation,
      status: "Ready for Orchestration",
      description: "10-slide venture standard investor storyline with problem, solution, TAM, and ask.",
      inputs: ["All synthesized outputs from agents 1-6"],
      outputs: ["10-slide pitch deck structure", "Slide speaker notes", "Elevator pitch scripts"],
    },
    {
      id: "execution-roadmap",
      title: "Execution Roadmap",
      agent: "Roadmap Planner Agent",
      icon: Milestone,
      status: "Ready for Orchestration",
      description: "Quarterly sprint backlog, MVP delivery milestones, and KPI execution dashboard.",
      inputs: ["Startup stage", "Available budget", "Team resources"],
      outputs: ["Phase-by-phase Gantt milestones", "MVP core sprint scope", "Go-to-market timeline"],
    },
  ];

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-40 bg-slate-200/60 rounded-2xl" />
        <div className="h-32 bg-slate-200/60 rounded-2xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="h-44 bg-slate-200/60 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <Card className="p-12 text-center">
        <AlertCircle className="w-12 h-12 text-slate-400 mx-auto mb-3" />
        <h3 className="text-base font-semibold text-slate-800">Project Not Found</h3>
        <p className="text-xs text-slate-500 mt-1">
          This project may have been deleted or moved.
        </p>
        <Link href="/dashboard/startups" className="mt-4 inline-block">
          <Button size="sm">Back to Startups</Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-8 pb-16">
      {/* Navigation & Header */}
      <div>
        <Link
          href="/dashboard/startups"
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-800 transition mb-3"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
          Back to Startups
        </Link>

        {/* Project Overview Card */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/80 shadow-subtle space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                  {project.startup_name}
                </h1>
                <Badge variant="brand">{project.industry}</Badge>
                <Badge variant="slate">{project.startup_stage}</Badge>
                <Badge variant="purple">{project.business_type}</Badge>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                {project.startup_idea}
              </p>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 self-start">
              <Button
                variant="secondary"
                size="sm"
                onClick={handleDuplicate}
                title="Duplicate startup"
              >
                <Copy className="w-3.5 h-3.5 mr-1.5" />
                Duplicate
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-danger hover:bg-rose-50 border-rose-200"
                onClick={() => setDeleteModalOpen(true)}
                title="Delete startup"
              >
                <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                Delete
              </Button>
            </div>
          </div>

          {/* Project Attributes Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-slate-100 text-xs">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">
                Target Audience
              </span>
              <strong className="text-slate-800 text-sm mt-0.5 block truncate">
                {project.target_audience}
              </strong>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">
                Target Geography
              </span>
              <strong className="text-slate-800 text-sm mt-0.5 block truncate">
                {project.country}
              </strong>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">
                Available Budget
              </span>
              <strong className="text-slate-800 text-sm mt-0.5 block truncate">
                {formatCurrency(project.available_budget, project.currency)}
              </strong>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">
                Initialized / Updated
              </span>
              <span className="text-slate-600 text-xs mt-0.5 block">
                {formatDate(project.created_at)} ({formatRelativeTime(project.updated_at)})
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* AI Analysis Readiness & Launch Section */}
      <Card className="border-brand-200 bg-gradient-to-r from-brand-50/70 via-white to-indigo-50/40 shadow-xs">
        <CardContent className="p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-xl">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-brand-600" />
              <h2 className="text-base font-bold text-slate-900">
                {latestAnalysis?.status === "completed"
                  ? "AI Multi-Agent Intelligence Blueprint Ready"
                  : latestAnalysis?.status === "running"
                  ? "AI Multi-Agent Analysis Running in Progress"
                  : "Your startup is ready for Multi-Agent AI Analysis"}
              </h2>
              {latestAnalysis?.status === "completed" && (
                <Badge variant="success">Completed</Badge>
              )}
              {latestAnalysis?.status === "running" && (
                <Badge variant="brand" className="animate-pulse">Active ({latestAnalysis.progress}%)</Badge>
              )}
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {latestAnalysis?.status === "completed"
                ? "Full executive synthesis across all 8 specialized agents is ready: TAM sizing, competitor moats, 3-year pro-forma, risk mitigations, and 90-day roadmap."
                : "VenturePilot AI orchestrates 8 specialized autonomous agents using LangGraph StateGraph & Google Gemini to research competitors, forecast financials, and craft your pitch deck."}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link href={`/dashboard/startups/${project.id}/intelligence`}>
              <Button size="md" variant="secondary" className="shadow-xs border border-indigo-200 text-indigo-700 bg-indigo-50/80 hover:bg-indigo-100">
                <Layers className="w-4 h-4 mr-1.5" />
                Phase 3 Dashboard
              </Button>
            </Link>

            <Link href={`/dashboard/workspace?projectId=${project.id}`}>
              <Button size="md" variant="primary" className="shadow-sm">
                <Sparkles className="w-4 h-4 mr-2" />
                {latestAnalysis?.status === "completed"
                  ? "Open in AI Workspace"
                  : latestAnalysis?.status === "running"
                  ? "View Live Cockpit"
                  : "Launch AI Analysis"}
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* 8 AI Intelligence Modules Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Intelligence Modules & Agents
            </h2>
            <p className="text-xs text-slate-500">
              Eight specialized agents architected for Phase 2 multi-agent graph execution.
            </p>
          </div>
          <span className="text-xs font-semibold text-brand-600">8 Planned Agents</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {modules.map((mod) => {
            const Icon = mod.icon;

            return (
              <Card
                key={mod.id}
                className="flex flex-col justify-between hover:border-brand-300 transition-all hover:shadow-card cursor-pointer group"
                onClick={() => {
                  setSelectedAgentInfo({
                    name: mod.agent,
                    description: mod.description,
                    inputs: mod.inputs,
                    outputs: mod.outputs,
                  });
                }}
              >
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-xl bg-slate-50 group-hover:bg-brand-50 text-slate-600 group-hover:text-brand-600 flex items-center justify-center transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <Badge variant="slate" size="sm">
                      Phase 2
                    </Badge>
                  </div>

                  <div>
                    <h3 className="font-bold text-sm text-slate-900 group-hover:text-brand-600 transition">
                      {mod.title}
                    </h3>
                    <p className="text-[11px] font-medium text-brand-600 mt-0.5">
                      {mod.agent}
                    </p>
                  </div>

                  <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                    {mod.description}
                  </p>
                </CardContent>

                <div className="p-4 pt-0">
                  <div className="w-full py-2 px-3 rounded-xl bg-slate-50 text-[11px] text-slate-600 font-medium group-hover:bg-brand-50 group-hover:text-brand-700 transition flex items-center justify-between">
                    <span>Inspect Pipeline</span>
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Phase 2 Architecture Preview Modal */}
      <Modal
        isOpen={phase2ModalOpen}
        onClose={() => setPhase2ModalOpen(false)}
        title="Phase 2 Multi-Agent Architecture Preview"
        description="How VenturePilot AI executes autonomous agents via Gemini 1.5 Pro and LangGraph."
        maxWidth="xl"
      >
        <div className="space-y-5">
          <div className="p-4 bg-brand-50/70 border border-brand-100 rounded-xl space-y-2">
            <div className="flex items-center gap-2 text-brand-900 font-bold text-xs uppercase tracking-wider">
              <Cpu className="w-4 h-4 text-brand-600" />
              <span>LangGraph Execution Graph Ready</span>
            </div>
            <p className="text-xs text-brand-950/80 leading-relaxed">
              In Phase 2, clicking "Execute Analysis" triggers a stateful LangGraph workflow. The graph passes your project parameters to 8 specialized Gemini agents in parallel and sequential dependencies.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Orchestrated Agent Workflow:
            </h4>
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1 text-xs">
              {modules.map((m, idx) => (
                <div
                  key={m.id}
                  className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-5 h-5 rounded-full bg-brand-600 text-white flex items-center justify-center font-bold text-[10px]">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="font-semibold text-slate-900">{m.agent}</p>
                      <p className="text-[11px] text-slate-500">{m.description}</p>
                    </div>
                  </div>
                  <Badge variant="brand" size="sm">
                    Pending P2 Key
                  </Badge>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button
              variant="primary"
              size="sm"
              onClick={() => setPhase2ModalOpen(false)}
            >
              Understood
            </Button>
          </div>
        </div>
      </Modal>

      {/* Individual Agent Details Modal */}
      {selectedAgentInfo && (
        <Modal
          isOpen={!!selectedAgentInfo}
          onClose={() => setSelectedAgentInfo(null)}
          title={selectedAgentInfo.name}
          description="Specialized intelligence node specifications."
          maxWidth="md"
        >
          <div className="space-y-4">
            <p className="text-xs text-slate-600 leading-relaxed">
              {selectedAgentInfo.description}
            </p>

            <div className="space-y-2">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
                Agent Inputs (From Project Data):
              </h4>
              <ul className="space-y-1 text-xs text-slate-600">
                {selectedAgentInfo.inputs.map((inp, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-600" />
                    <span>{inp}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
                Planned Outputs (Phase 2):
              </h4>
              <ul className="space-y-1 text-xs text-slate-600">
                {selectedAgentInfo.outputs.map((out, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{out}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-end pt-4 border-t border-slate-100">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSelectedAgentInfo(null)}
              >
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete Startup"
        description="This will permanently delete this startup from SQLite."
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-600">
            Are you sure you want to delete{" "}
            <strong>"{project.startup_name}"</strong>?
          </p>
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setDeleteModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              isLoading={isDeleting}
              onClick={confirmDelete}
            >
              Confirm Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
