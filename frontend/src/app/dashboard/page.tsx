"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/services/api";
import { DashboardOverview, ProjectActivity } from "@/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency, formatRelativeTime, formatDate } from "@/lib/utils";
import {
  Rocket,
  FolderKanban,
  CheckCircle2,
  Lightbulb,
  Plus,
  ArrowRight,
  TrendingUp,
  Activity,
  Layers,
  Sparkles,
  RefreshCw,
  AlertTriangle,
  Building2,
  Compass,
} from "lucide-react";

export default function DashboardOverviewPage() {
  const [data, setData] = useState<DashboardOverview | null>(null);
  const [activities, setActivities] = useState<ProjectActivity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [overviewData, activityData] = await Promise.all([
        api.getDashboardOverview(),
        api.getDashboardActivity(8),
      ]);
      setData(overviewData);
      setActivities(activityData.activities);
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard metrics");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-20 bg-slate-200/60 rounded-2xl w-full" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-slate-200/60 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-80 bg-slate-200/60 rounded-2xl" />
          <div className="h-80 bg-slate-200/60 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 bg-rose-50 border border-rose-200 rounded-2xl text-center space-y-4">
        <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto" />
        <h3 className="text-base font-semibold text-rose-900">Backend Connection Notice</h3>
        <p className="text-sm text-rose-700 max-w-md mx-auto">{error}</p>
        <Button onClick={fetchDashboardData} variant="primary" size="sm">
          <RefreshCw className="w-4 h-4 mr-2" />
          Retry Connection
        </Button>
      </div>
    );
  }

  const hasProjects = data && data.total_startups > 0;

  return (
    <div className="space-y-8 pb-10">
      {/* Top Banner / Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-subtle">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Welcome to StartupPilot AI
            </h1>
            <Badge variant="brand">Phase 1</Badge>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Build, validate, and execute your startup idea with multi-agent intelligence.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button
            onClick={fetchDashboardData}
            variant="secondary"
            size="sm"
            title="Refresh metrics from backend"
          >
            <RefreshCw className="w-4 h-4 mr-1.5" />
            Sync Data
          </Button>
          <Link href="/dashboard/startups/new">
            <Button size="sm">
              <Plus className="w-4 h-4 mr-1.5" />
              New Startup
            </Button>
          </Link>
        </div>
      </div>

      {/* Honest Metrics Cards (Honest 0 for new users) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Startups */}
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Total Startups
              </p>
              <p className="text-3xl font-bold text-slate-900 mt-1">
                {data?.total_startups ?? 0}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">Saved to your project workspace</p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <FolderKanban className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        {/* Active Projects */}
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Active Projects
              </p>
              <p className="text-3xl font-bold text-slate-900 mt-1">
                {data?.active_projects ?? 0}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">In planning & validation</p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Rocket className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        {/* Completed Projects */}
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Completed
              </p>
              <p className="text-3xl font-bold text-slate-900 mt-1">
                {data?.completed_projects ?? 0}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">Ready for investor launch</p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        {/* Startup Ideas */}
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Idea Stage
              </p>
              <p className="text-3xl font-bold text-slate-900 mt-1">
                {data?.startup_ideas ?? 0}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">Early concepts</p>
            </div>
            <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Lightbulb className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      {!hasProjects ? (
        /* Empty-state Onboarding */
        <Card className="border-dashed border-2 border-slate-200">
          <CardContent className="p-12 text-center max-w-xl mx-auto space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-brand-50 text-brand-600 mx-auto flex items-center justify-center shadow-xs">
              <Compass className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                No startups created yet
              </h2>
              <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">
                Start your journey by defining your first startup concept. Our multi-agent system will help analyze markets, assess competitors, and build a full business plan.
              </p>
            </div>
            <div className="pt-2">
              <Link href="/dashboard/startups/new">
                <Button size="lg" className="shadow-sm">
                  <Plus className="w-5 h-5 mr-2" />
                  Create Your First Startup
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Startups (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Recent Startups
                </h2>
                <p className="text-xs text-slate-500">
                  Your active intelligence pipelines
                </p>
              </div>
              <Link
                href="/dashboard/startups"
                className="text-xs font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1"
              >
                View all ({data.total_startups})
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {data.recent_projects.map((project) => (
                <Card
                  key={project.id}
                  className="hover:border-brand-200 transition-colors group"
                >
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Link
                            href={`/dashboard/startups/${project.id}`}
                            className="font-semibold text-slate-900 hover:text-brand-600 transition text-base truncate"
                          >
                            {project.startup_name}
                          </Link>
                          <Badge variant="brand" size="sm">
                            {project.industry}
                          </Badge>
                          <Badge variant="slate" size="sm">
                            {project.startup_stage}
                          </Badge>
                        </div>
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {project.startup_idea}
                        </p>
                      </div>
                      <Link href={`/dashboard/startups/${project.id}`}>
                        <Button variant="secondary" size="sm" className="shrink-0">
                          Inspect
                          <ArrowRight className="w-3.5 h-3.5 ml-1" />
                        </Button>
                      </Link>
                    </div>

                    {/* Progress Bar */}
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                      <div className="flex items-center gap-4">
                        <span>
                          Budget:{" "}
                          <strong className="text-slate-700">
                            {formatCurrency(project.available_budget, project.currency)}
                          </strong>
                        </span>
                        <span>•</span>
                        <span>
                          Target:{" "}
                          <strong className="text-slate-700">
                            {project.country}
                          </strong>
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-slate-700">
                          {project.progress}% Complete
                        </span>
                        <div className="w-20 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-brand-600 h-1.5 rounded-full"
                            style={{ width: `${project.progress}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Right column: Recent Activity & Quick Actions */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Quick Actions</CardTitle>
                <CardDescription className="text-xs">
                  Common workflow operations
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 pt-0">
                <Link href="/dashboard/startups/new" className="block">
                  <div className="p-3 rounded-xl border border-slate-200/80 hover:bg-slate-50 hover:border-slate-300 transition flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center">
                      <Plus className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-800">
                        Create New Startup
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Launch multi-step creation wizard
                      </p>
                    </div>
                  </div>
                </Link>

                <Link href="/dashboard/workspace" className="block">
                  <div className="p-3 rounded-xl border border-brand-200/80 bg-brand-50/30 hover:bg-brand-50 hover:border-brand-300 transition flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-brand-600 text-white flex items-center justify-center shadow-xs">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
                        AI Intelligence Workspace
                        <Badge variant="brand" className="text-[9px] px-1 py-0">LIVE</Badge>
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Launch multi-agent analysis & blueprints
                      </p>
                    </div>
                  </div>
                </Link>

                <Link href="/dashboard/startups" className="block">
                  <div className="p-3 rounded-xl border border-slate-200/80 hover:bg-slate-50 hover:border-slate-300 transition flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                      <FolderKanban className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-800">
                        Manage All Projects
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Filter, search, duplicate or edit
                      </p>
                    </div>
                  </div>
                </Link>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Activity className="w-4 h-4 text-brand-600" />
                    Recent Activity
                  </CardTitle>
                  <span className="text-[11px] text-slate-400">Recent project activity</span>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                {activities.length === 0 ? (
                  <p className="text-xs text-slate-400 py-3 text-center">
                    No recent activities recorded yet.
                  </p>
                ) : (
                  <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                    {activities.map((act) => (
                      <div
                        key={act.id}
                        className="text-xs pb-2.5 border-b border-slate-100 last:border-0 last:pb-0"
                      >
                        <p className="font-medium text-slate-800">
                          {act.description}
                        </p>
                        <span className="text-[10px] text-slate-400 mt-0.5 block">
                          {formatRelativeTime(act.created_at)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
