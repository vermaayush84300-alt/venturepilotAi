"use client";

export const dynamic = "force-dynamic";

import React, { useEffect, useState, useMemo, useCallback, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { api } from "@/services/api";
import { Project, StartupStage, BusinessType } from "@/types";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { formatCurrency, formatDate, formatRelativeTime } from "@/lib/utils";
import {
  LayoutGrid,
  List as ListIcon,
  Search,
  Plus,
  Copy,
  Trash2,
  Edit,
  ExternalLink,
  Filter,
  RefreshCw,
  FolderKanban,
  AlertCircle,
  MoreVertical,
  CheckCircle2,
} from "lucide-react";

const INDUSTRIES = [
  "All",
  "AI/ML",
  "SaaS",
  "FinTech",
  "Healthcare",
  "E-commerce",
  "Education",
  "Logistics",
  "Agriculture",
  "Environment",
  "Other",
];

const STAGES = ["All", "Idea", "Research", "MVP", "Early Launch", "Growth"];

export default function MyStartupsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6 animate-pulse">
          <div className="h-16 bg-slate-200/60 rounded-2xl w-full" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-60 bg-slate-200/60 rounded-2xl" />
            ))}
          </div>
        </div>
      }
    >
      <StartupsContent />
    </Suspense>
  );
}

function StartupsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { success, error: toastError } = useToast();

  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [selectedIndustry, setSelectedIndustry] = useState("All");
  const [selectedStage, setSelectedStage] = useState("All");
  const [sortBy, setSortBy] = useState<"updated" | "created" | "name">("updated");

  // Modals
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [projectToEdit, setProjectToEdit] = useState<Project | null>(null);
  const [editForm, setEditForm] = useState({
    startup_name: "",
    startup_idea: "",
    industry: "",
    startup_stage: "Idea" as StartupStage,
    available_budget: 0,
  });
  const [isEditing, setIsEditing] = useState(false);

  const fetchProjects = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await api.getProjects();
      setProjects(data);
    } catch (err: any) {
      toastError(err.message || "Failed to load startups");
    } finally {
      setIsLoading(false);
    }
  }, [toastError]);

  useEffect(() => {
    void fetchProjects();
  }, [fetchProjects]);

  // Filtered & Sorted Projects
  const filteredProjects = useMemo(() => {
    return projects
      .filter((p) => {
        const matchesSearch =
          p.startup_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.startup_idea.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.industry.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesIndustry =
          selectedIndustry === "All" || p.industry.toLowerCase() === selectedIndustry.toLowerCase();

        const matchesStage =
          selectedStage === "All" || p.startup_stage.toLowerCase() === selectedStage.toLowerCase();

        return matchesSearch && matchesIndustry && matchesStage;
      })
      .sort((a, b) => {
        if (sortBy === "updated") {
          return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
        }
        if (sortBy === "created") {
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        }
        return a.startup_name.localeCompare(b.startup_name);
      });
  }, [projects, searchQuery, selectedIndustry, selectedStage, sortBy]);

  // Actions
  const handleDuplicate = async (project: Project) => {
    try {
      const duplicated = await api.duplicateProject(project.id);
      success(`Duplicated "${project.startup_name}" successfully`);
      setProjects((prev) => [duplicated, ...prev]);
    } catch (err: any) {
      toastError(err.message || "Failed to duplicate startup");
    }
  };

  const confirmDelete = async () => {
    if (!projectToDelete) return;
    setIsDeleting(true);
    try {
      await api.deleteProject(projectToDelete.id);
      success(`Deleted "${projectToDelete.startup_name}"`);
      setProjects((prev) => prev.filter((p) => p.id !== projectToDelete.id));
      setDeleteModalOpen(false);
      setProjectToDelete(null);
    } catch (err: any) {
      toastError(err.message || "Failed to delete project");
    } finally {
      setIsDeleting(false);
    }
  };

  const openEditModal = (project: Project) => {
    setProjectToEdit(project);
    setEditForm({
      startup_name: project.startup_name,
      startup_idea: project.startup_idea,
      industry: project.industry,
      startup_stage: project.startup_stage,
      available_budget: project.available_budget,
    });
    setEditModalOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectToEdit) return;
    setIsEditing(true);
    try {
      const updated = await api.updateProject(projectToEdit.id, editForm);
      success(`Updated "${updated.startup_name}"`);
      setProjects((prev) =>
        prev.map((p) => (p.id === updated.id ? updated : p))
      );
      setEditModalOpen(false);
      setProjectToEdit(null);
    } catch (err: any) {
      toastError(err.message || "Failed to update project");
    } finally {
      setIsEditing(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            My Startups
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage your startup concepts, intelligence models, and execution blueprints.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button
            onClick={fetchProjects}
            variant="secondary"
            size="sm"
            title="Refresh list"
          >
            <RefreshCw className="w-4 h-4 mr-1.5" />
            Refresh
          </Button>
          <Link href="/dashboard/startups/new">
            <Button size="sm">
              <Plus className="w-4 h-4 mr-1.5" />
              New Startup
            </Button>
          </Link>
        </div>
      </div>

      {/* Filter and Control Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-subtle flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="flex flex-1 flex-col sm:flex-row gap-2.5 items-center">
          {/* Search */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by name, idea, keyword..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
            />
          </div>

          {/* Industry Filter */}
          <select
            value={selectedIndustry}
            onChange={(e) => setSelectedIndustry(e.target.value)}
            className="w-full sm:w-auto bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
          >
            {INDUSTRIES.map((ind) => (
              <option key={ind} value={ind}>
                Industry: {ind}
              </option>
            ))}
          </select>

          {/* Stage Filter */}
          <select
            value={selectedStage}
            onChange={(e) => setSelectedStage(e.target.value)}
            className="w-full sm:w-auto bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
          >
            {STAGES.map((stg) => (
              <option key={stg} value={stg}>
                Stage: {stg}
              </option>
            ))}
          </select>
        </div>

        {/* View toggle and sort */}
        <div className="flex items-center gap-2 self-end md:self-center">
          <select
            value={sortBy}
            onChange={(e: any) => setSortBy(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
          >
            <option value="updated">Recently Updated</option>
            <option value="created">Recently Created</option>
            <option value="name">Alphabetical</option>
          </select>

          <div className="flex items-center border border-slate-200 rounded-xl p-0.5 bg-slate-50">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-lg transition ${
                viewMode === "grid"
                  ? "bg-white text-brand-600 shadow-xs"
                  : "text-slate-400 hover:text-slate-700"
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-1.5 rounded-lg transition ${
                viewMode === "list"
                  ? "bg-white text-brand-600 shadow-xs"
                  : "text-slate-400 hover:text-slate-700"
              }`}
              title="List View"
            >
              <ListIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Startups List / Grid Content */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-pulse">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-60 bg-slate-200/60 rounded-2xl" />
          ))}
        </div>
      ) : filteredProjects.length === 0 ? (
        <Card className="border-dashed border-2 border-slate-200 p-12 text-center">
          <FolderKanban className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-800">
            {projects.length === 0 ? "No startups found" : "No matching startups"}
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {projects.length === 0
              ? "You haven't created any startup projects yet. Use the multi-step creation wizard to get started."
              : "Try adjusting your search filters or clearing the criteria to see all startups."}
          </p>
          <div className="mt-5">
            {projects.length === 0 ? (
              <Link href="/dashboard/startups/new">
                <Button size="sm">
                  <Plus className="w-4 h-4 mr-1.5" />
                  Create First Startup
                </Button>
              </Link>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedIndustry("All");
                  setSelectedStage("All");
                }}
              >
                Reset Filters
              </Button>
            )}
          </div>
        </Card>
      ) : viewMode === "grid" ? (
        /* Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProjects.map((project) => (
            <Card
              key={project.id}
              className="flex flex-col justify-between hover:border-brand-200 transition-all hover:shadow-card group"
            >
              <CardContent className="p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link
                      href={`/dashboard/startups/${project.id}`}
                      className="font-bold text-slate-900 group-hover:text-brand-600 transition text-base line-clamp-1"
                    >
                      {project.startup_name}
                    </Link>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Updated {formatRelativeTime(project.updated_at)}
                    </p>
                  </div>
                  <Badge variant="brand" size="sm">
                    {project.industry}
                  </Badge>
                </div>

                <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                  {project.startup_idea}
                </p>

                <div className="flex items-center gap-2 flex-wrap pt-1">
                  <Badge variant="slate" size="sm">
                    {project.startup_stage}
                  </Badge>
                  <Badge variant="purple" size="sm">
                    {project.business_type}
                  </Badge>
                  <span className="text-[11px] text-slate-500 font-medium ml-auto">
                    {project.country}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="space-y-1.5 pt-2 border-t border-slate-100">
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>Readiness Progress</span>
                    <span className="font-semibold text-slate-700">
                      {project.progress}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-brand-600 h-1.5 rounded-full transition-all duration-300"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                </div>
              </CardContent>

              {/* Action buttons */}
              <div className="px-5 py-3 bg-slate-50/60 border-t border-slate-100 flex items-center justify-between">
                <Link href={`/dashboard/startups/${project.id}`}>
                  <Button variant="outline" size="sm" className="bg-white">
                    <ExternalLink className="w-3.5 h-3.5 mr-1.5 text-slate-500" />
                    Details
                  </Button>
                </Link>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleDuplicate(project)}
                    className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-slate-100 rounded-lg transition"
                    title="Duplicate Project"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => openEditModal(project)}
                    className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition"
                    title="Quick Edit"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      setProjectToDelete(project);
                      setDeleteModalOpen(true);
                    }}
                    className="p-1.5 text-slate-400 hover:text-danger hover:bg-rose-50 rounded-lg transition"
                    title="Delete Project"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        /* List View */
        <Card>
          <div className="divide-y divide-slate-100 overflow-x-auto">
            {filteredProjects.map((project) => (
              <div
                key={project.id}
                className="p-4 hover:bg-slate-50/70 transition flex items-center justify-between gap-4 min-w-[650px]"
              >
                <div className="space-y-1 flex-1 min-w-0 max-w-sm">
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/dashboard/startups/${project.id}`}
                      className="font-semibold text-slate-900 hover:text-brand-600 text-sm truncate"
                    >
                      {project.startup_name}
                    </Link>
                    <Badge variant="brand" size="sm">
                      {project.industry}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-500 truncate">
                    {project.startup_idea}
                  </p>
                </div>

                <div className="flex items-center gap-4 text-xs text-slate-600">
                  <Badge variant="slate" size="sm">
                    {project.startup_stage}
                  </Badge>
                  <span className="w-24 text-right">
                    {formatCurrency(project.available_budget, project.currency)}
                  </span>
                  <div className="w-28 space-y-1">
                    <div className="flex justify-between text-[10px] text-slate-500">
                      <span>Progress</span>
                      <span>{project.progress}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-brand-600 h-1.5 rounded-full"
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <Link href={`/dashboard/startups/${project.id}`}>
                    <Button variant="secondary" size="sm">
                      View
                    </Button>
                  </Link>
                  <button
                    onClick={() => handleDuplicate(project)}
                    className="p-2 text-slate-400 hover:text-brand-600 rounded-lg hover:bg-slate-100"
                    title="Duplicate"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => openEditModal(project)}
                    className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
                    title="Edit"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      setProjectToDelete(project);
                      setDeleteModalOpen(true);
                    }}
                    className="p-2 text-slate-400 hover:text-danger rounded-lg hover:bg-rose-50"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Confirm Deletion"
        description="This action cannot be undone. All project activity will be removed from SQLite."
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Are you sure you want to delete startup project{" "}
            <strong className="text-slate-900 font-semibold">
              "{projectToDelete?.startup_name}"
            </strong>
            ?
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
              Delete Project
            </Button>
          </div>
        </div>
      </Modal>

      {/* Quick Edit Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Startup Project"
        description="Update project details in database."
        maxWidth="md"
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <Input
            label="Startup Name"
            value={editForm.startup_name}
            onChange={(e) =>
              setEditForm({ ...editForm, startup_name: e.target.value })
            }
            required
          />
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
              Startup Idea
            </label>
            <textarea
              rows={3}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/10"
              value={editForm.startup_idea}
              onChange={(e) =>
                setEditForm({ ...editForm, startup_idea: e.target.value })
              }
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                Industry
              </label>
              <select
                value={editForm.industry}
                onChange={(e) =>
                  setEditForm({ ...editForm, industry: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-600 focus:outline-none"
              >
                {INDUSTRIES.filter((i) => i !== "All").map((ind) => (
                  <option key={ind} value={ind}>
                    {ind}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                Stage
              </label>
              <select
                value={editForm.startup_stage}
                onChange={(e: any) =>
                  setEditForm({ ...editForm, startup_stage: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-600 focus:outline-none"
              >
                {STAGES.filter((s) => s !== "All").map((stg) => (
                  <option key={stg} value={stg}>
                    {stg}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setEditModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" isLoading={isEditing}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
