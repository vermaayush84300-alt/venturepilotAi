"use client";

import { useEffect, useState } from "react";
import { FileDown, FileSearch, FileText, LoaderCircle, Search, Upload } from "lucide-react";
import { api, API_BASE_URL } from "@/services/api";
import { Project } from "@/types";

type ResearchResult = {
  id?: string;
  query: string;
  answer: string;
  grounded?: boolean;
  sources: { reference: string; document_id: string; title: string; page_number?: number | null; excerpt: string; relevance: number }[];
  created_at?: string;
};

export default function ResearchPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectId, setProjectId] = useState("");
  const [query, setQuery] = useState("");
  const [history, setHistory] = useState<ResearchResult[]>([]);
  const [active, setActive] = useState<ResearchResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [uploadBusy, setUploadBusy] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    api.getProjects().then((list) => {
      setProjects(list);
      const requestedId = new URLSearchParams(window.location.search).get("projectId");
      const selected = list.find((item) => item.id === requestedId)?.id || list[0]?.id || "";
      setProjectId(selected);
    }).catch((error) => setNotice(error.message || "Projects could not be loaded."));
  }, []);

  useEffect(() => {
    if (!projectId) return;
    api.getResearchHistory(projectId).then((items) => setHistory(items)).catch(() => setHistory([]));
  }, [projectId]);

  const ask = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!projectId || query.trim().length < 3) return;
    setBusy(true); setNotice("");
    try {
      const result = await api.researchProject(projectId, query.trim());
      setActive(result);
      setHistory((items) => [result, ...items]);
      setQuery("");
    } catch (error: any) {
      setNotice(error.message || "Research could not be completed.");
    } finally { setBusy(false); }
  };

  const upload = async (file?: File) => {
    if (!file || !projectId) return;
    setUploadBusy(true); setNotice("");
    const body = new FormData();
    body.append("file", file);
    body.append("project_id", projectId);
    body.append("title", file.name);
    try {
      const token = localStorage.getItem("vp_access_token");
      const response = await fetch(`${API_BASE_URL}/documents/upload`, {
        method: "POST", body,
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const result = await response.json();
      if (!response.ok) throw new Error(typeof result.detail === "string" ? result.detail : "Document upload failed.");
      const status = result.evaluation?.indexing_status;
      setNotice(status === "indexed"
        ? `${file.name} is indexed (${result.evaluation.indexed_chunks} evidence passages).`
        : result.evaluation?.indexing_message || `${file.name} was saved.`);
    } catch (error: any) {
      setNotice(error.message || "Document upload failed.");
    } finally { setUploadBusy(false); }
  };

  const downloadReport = () => {
    if (!active) return;
    const sourceText = active.sources.map((source) => `### [${source.reference}] ${source.title}${source.page_number ? ` · page ${source.page_number}` : ""}\n\n> ${source.excerpt.replace(/\n/g, "\n> ")}`).join("\n\n");
    const markdown = `# Research report\n\n**Question:** ${active.query}\n\n## Answer\n\n${active.answer}\n\n## Retrieved evidence\n\n${sourceText || "No relevant evidence was retrieved."}\n`;
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url; anchor.download = "venturepilot-research-report.md"; anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="mx-auto max-w-6xl space-y-7 p-5 md:p-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Evidence workspace</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">AI Research</h1>
          <p className="mt-2 max-w-2xl text-base leading-7 text-slate-600">Ask questions against documents in this startup’s workspace. Answers are grounded in retrieved passages and include document citations.</p>
        </div>
        <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
          Startup
          <select value={projectId} onChange={(event) => { setProjectId(event.target.value); setActive(null); }} className="min-w-52 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base">
            {projects.map((project) => <option key={project.id} value={project.id}>{project.startup_name}</option>)}
          </select>
        </label>
      </header>

      {notice && <div role="status" className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-900">{notice}</div>}

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5">
          <form onSubmit={ask} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <label htmlFor="research-question" className="block text-lg font-semibold text-slate-900">Ask your project documents</label>
            <p className="mt-1 text-sm text-slate-500">Responses use retrieved document passages. The system says when it cannot find relevant evidence.</p>
            <div className="mt-4 flex gap-2">
              <input id="research-question" value={query} onChange={(event) => setQuery(event.target.value)} maxLength={2000} minLength={3} placeholder="e.g. What customer segments are mentioned in my research?" className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-3 text-base focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100" />
              <button disabled={busy || !projectId || query.trim().length < 3} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50">
                {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}{busy ? "Researching" : "Research"}
              </button>
            </div>
          </form>

          {active ? <article className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-medium text-indigo-600">Question</p><h2 className="mt-1 text-lg font-semibold text-slate-950">{active.query}</h2></div><div className="flex shrink-0 items-center gap-2"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${active.grounded ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}`}>{active.grounded ? "Evidence grounded" : "No relevant evidence"}</span><button onClick={downloadReport} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"><FileDown className="h-4 w-4" />Export</button></div></div>
            <p className="whitespace-pre-wrap text-base leading-7 text-slate-700">{active.answer}</p>
            {active.sources.length > 0 && <div><h3 className="mb-3 text-base font-semibold text-slate-900">Retrieved evidence</h3><div className="space-y-3">{active.sources.map((source) => <div key={source.reference} className="rounded-xl border border-slate-200 bg-slate-50 p-4"><div className="flex items-center justify-between gap-3"><p className="font-semibold text-slate-900">[{source.reference}] {source.title}{source.page_number ? ` · page ${source.page_number}` : ""}</p><span className="shrink-0 text-xs text-slate-500">Similarity {source.relevance.toFixed(2)}</span></div><p className="mt-2 text-sm leading-6 text-slate-600">{source.excerpt}</p></div>)}</div></div>}
          </article> : <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center"><FileSearch className="mx-auto h-9 w-9 text-slate-400" /><h2 className="mt-3 text-lg font-semibold text-slate-900">Your evidence answers appear here</h2><p className="mx-auto mt-1 max-w-lg text-sm leading-6 text-slate-500">Upload your market notes, plans, or customer research. The system indexes passages and searches them before answering.</p></div>}
        </div>

        <aside className="space-y-5">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900"><Upload className="h-5 w-5 text-indigo-600" />Add a source</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">PDF, DOCX, TXT, MD, CSV, or JSON. Maximum 10 MB. Uploaded files are never executed.</p>
            <label className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm font-semibold text-indigo-700 hover:bg-indigo-100">
              {uploadBusy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}{uploadBusy ? "Processing source" : "Choose document"}
              <input type="file" accept=".pdf,.docx,.txt,.md,.csv,.json" className="sr-only" disabled={!projectId || uploadBusy} onChange={(event) => { void upload(event.target.files?.[0]); event.currentTarget.value = ""; }} />
            </label>
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Recent research</h2>
            {history.length ? <ul className="mt-3 space-y-2">{history.slice(0, 8).map((item, index) => <li key={item.id || `${item.query}-${index}`}><button onClick={() => setActive(item)} className="w-full rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50">{item.query}</button></li>)}</ul> : <p className="mt-2 text-sm leading-6 text-slate-500">Research history will be saved here for this startup.</p>}
          </section>
          <p className="px-1 text-xs leading-5 text-slate-500">Source relevance is a retrieval similarity signal. It is not a confidence or truth score.</p>
        </aside>
      </section>
    </main>
  );
}
