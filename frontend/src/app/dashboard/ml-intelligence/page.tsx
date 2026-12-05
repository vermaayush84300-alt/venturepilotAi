"use client";

import { useEffect, useState } from "react";
import { BrainCircuit, LoaderCircle, Upload } from "lucide-react";
import { api, API_BASE_URL } from "@/services/api";
import { Project } from "@/types";

export default function MLIntelligencePage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectId, setProjectId] = useState("");
  const [result, setResult] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    api.getProjects().then((items) => {
      setProjects(items);
      const requested = new URLSearchParams(window.location.search).get("projectId");
      setProjectId(items.find((item) => item.id === requested)?.id || items[0]?.id || "");
    }).catch((error) => setMessage(error.message || "Projects could not be loaded."));
  }, []);

  const train = async (file?: File) => {
    if (!file || !projectId) return;
    setBusy(true); setMessage(""); setResult(null);
    const form = new FormData(); form.append("file", file); form.append("project_id", projectId);
    try {
      const token = localStorage.getItem("vp_access_token");
      const response = await fetch(`${API_BASE_URL}/ml/segment`, { method: "POST", body: form, headers: token ? { Authorization: `Bearer ${token}` } : {} });
      const payload = await response.json();
      if (!response.ok) throw new Error(typeof payload.detail === "string" ? payload.detail : "Segmentation failed.");
      setResult(payload);
    } catch (error: any) { setMessage(error.message || "The dataset could not be analyzed."); }
    finally { setBusy(false); }
  };

  return <main className="mx-auto max-w-6xl space-y-7 p-5 md:p-8">
    <header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Applied machine learning</p><h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Customer Segmentation</h1><p className="mt-2 max-w-2xl text-base leading-7 text-slate-600">Train an exploratory clustering model on your own customer CSV. No sample dataset or simulated accuracy is used.</p></div><label className="flex items-center gap-3 text-sm font-medium text-slate-700">Startup<select value={projectId} onChange={(event) => setProjectId(event.target.value)} className="min-w-48 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base">{projects.map((item) => <option key={item.id} value={item.id}>{item.startup_name}</option>)}</select></label></header>
    {message && <p role="status" className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-900">{message}</p>}
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex items-start gap-4"><div className="rounded-xl bg-indigo-50 p-3 text-indigo-600"><BrainCircuit className="h-6 w-6" /></div><div><h2 className="text-lg font-semibold text-slate-900">Segment your customer data</h2><p className="mt-1 text-sm leading-6 text-slate-600">Use at least three customer rows and two numeric features, such as monthly spend and order frequency. Likely ID columns are excluded. The uploaded CSV is analyzed in memory and is not retained.</p></div></div><label className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700">{busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}{busy ? "Training clustering models…" : "Choose customer CSV"}<input type="file" accept=".csv,text/csv" className="sr-only" disabled={!projectId || busy} onChange={(event) => { void train(event.target.files?.[0]); event.currentTarget.value = ""; }} /></label></section>
    {result && <section className="space-y-5"><div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-4"><div><h2 className="text-xl font-semibold text-slate-950">Segmentation results</h2><p className="mt-1 text-sm text-slate-600">{result.rows_used} rows · {result.features_used.join(", ")}</p></div><div className="rounded-xl bg-emerald-50 px-4 py-3"><p className="text-xs font-semibold uppercase text-emerald-800">Silhouette score</p><p className="mt-1 text-2xl font-bold text-emerald-950">{result.silhouette_score}</p></div></div><p className="mt-4 text-sm text-slate-500">{result.algorithm} · selected {result.selected_cluster_count} groups</p></div><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{result.groups.map((group: any) => <article key={group.cluster} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm font-semibold text-indigo-700">Segment {group.cluster + 1}</p><p className="mt-2 text-2xl font-bold text-slate-950">{group.customer_count} customers</p><p className="text-sm text-slate-500">{group.share_percent}% of uploaded rows</p><dl className="mt-4 space-y-2">{Object.entries(group.feature_means).map(([feature, value]: [string, any]) => <div key={feature} className="flex justify-between gap-3 border-t border-slate-100 pt-2 text-sm"><dt className="text-slate-600">{feature}</dt><dd className="font-semibold text-slate-900">{value}</dd></div>)}</dl></article>)}</div><div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900"><strong>Interpretation:</strong> {result.limitations}</div></section>}
  </main>;
}
