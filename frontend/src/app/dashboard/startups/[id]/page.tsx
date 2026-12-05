"use client";

import React, { useEffect, useState, useCallback } from "react";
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
  Layers,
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

  // Delete modal
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchProjectData = useCallback(async () => {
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
  }, [projectId, toastError]);

  useEffect(() => {
    if (projectId) {
      fetchProjectData();
    }
  }, [projectId, fetchProjectData]);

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
      href: "market-research",
      description: "Sourced market sizing, target segments, trends, and research evidence.",
    },
    {
      id: "competitors",
      title: "Competitor Analysis",
      agent: "Competitor Analyst Agent",
      icon: Users2,
      href: "competitors",
      description: "Source-linked direct and indirect competitor research with feature gaps.",
    },
    {
      id: "business-model",
      title: "Business Model",
      agent: "Business Strategist Agent",
      icon: PieChart,
      href: "business-model",
      description: "Project-specific customer segments, value proposition, costs, and revenue streams.",
    },
    {
      id: "financial-planning",
      title: "Financial Planning",
      agent: "Financial Modeler Agent",
      icon: DollarSign,
      href: "financial-planning",
      description: "Build a forecast from your own pricing, customer, cost, and growth assumptions.",
    },
    {
      id: "risk-analysis",
      title: "Risk Analysis",
      agent: "Risk Assessor Agent",
      icon: ShieldAlert,
      href: "risk-analysis",
      description: "Project-specific operating, technical, and market risks with mitigation ideas.",
    },
    {
      id: "validation",
      title: "Customer Validation",
      agent: "Customer Validator Agent",
      icon: CheckCircle,
      href: "validation",
      description: "Customer discovery questions, validation experiments, and feasibility analysis.",
    },
    {
      id: "pitch-deck",
      title: "Pitch Deck Narrative",
      agent: "Pitch Deck Architect Agent",
      icon: Presentation,
      href: "pitch-deck",
      description: "A flexible investor outline grounded in the project and available research.",
    },
    {
      id: "execution-roadmap",
      title: "Execution Roadmap",
      agent: "Roadmap Planner Agent",
      icon: Milestone,
      href: "execution-roadmap",
      description: "Milestones and deliverables shaped by your startup’s stage and goals.",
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
                ? "Your market, competitor, business model, risk, validation, pitch, and roadmap reports are ready. Financial forecasts use assumptions entered in Financial Planning."
                : "Run the AI analysis to generate source-linked research and project-specific reports across these modules."}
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
            <p className="text-sm text-slate-500">
              Open a working module for this startup. Run the AI analysis above to generate its research and reports.
            </p>
          </div>
          <span className="text-sm font-semibold text-brand-600">8 AI modules</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {modules.map((mod) => {
            const Icon = mod.icon;
            const href = `/dashboard/${mod.href}?projectId=${project.id}`;
            const badgeLabel = latestAnalysis?.status === "running"
              ? "Analysis running"
              : latestAnalysis?.status === "completed"
                ? "View report"
                : latestAnalysis?.status === "failed"
                  ? "Review failure"
                  : "Ready to use";

            return (
              <Link key={mod.id} href={href} className="block h-full rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2">
                <Card className="flex h-full flex-col justify-between transition-all hover:border-brand-300 hover:shadow-card group">
                  <CardContent className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-xl bg-slate-50 group-hover:bg-brand-50 text-slate-600 group-hover:text-brand-600 flex items-center justify-center transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <Badge variant={latestAnalysis?.status === "completed" ? "success" : latestAnalysis?.status === "running" ? "brand" : "slate"} size="sm">{badgeLabel}</Badge>
                  </div>

                  <div>
                    <h3 className="font-bold text-sm text-slate-900 group-hover:text-brand-600 transition">
                      {mod.title}
                    </h3>
                    <p className="text-sm font-medium text-brand-600 mt-0.5">
                      {mod.agent}
                    </p>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                    {mod.description}
                  </p>
                  </CardContent>

                  <div className="p-4 pt-0">
                    <div className="w-full rounded-xl bg-slate-50 px-3 py-3 text-sm font-semibold text-slate-700 transition group-hover:bg-brand-50 group-hover:text-brand-700 flex items-center justify-between">
                      <span>Open {mod.title}</span>
                      <Sparkles className="w-4 h-4" />
                    </div>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>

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
