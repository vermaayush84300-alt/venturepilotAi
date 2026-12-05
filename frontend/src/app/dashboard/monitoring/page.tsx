"use client";

import { useEffect, useState } from "react";
import { Activity, AlertCircle, Clock3, RefreshCw, ShieldCheck } from "lucide-react";
import { api } from "@/services/api";

export default function MonitoringPage() {
  const [metrics, setMetrics] = useState<any>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    setError("");
    try { setMetrics(await api.getMonitoringMetrics()); }
    catch (err: any) { setError(err.message || "Monitoring data could not be loaded."); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), 15000);
    return () => window.clearInterval(timer);
  }, []);

  const cards = [
    { title: "API requests", value: metrics?.requests ?? 0, icon: Activity },
    { title: "Server errors", value: metrics?.server_errors ?? 0, icon: AlertCircle },
    { title: "Average response", value: `${metrics?.average_response_ms ?? 0} ms`, icon: Clock3 },
    { title: "Gemini", value: metrics?.gemini_api_key_configured ? "Configured" : "Not configured", icon: ShieldCheck },
  ];

  return <main className="mx-auto max-w-6xl space-y-7 p-5 md:p-8">
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">System health</p><h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">Monitoring</h1><p className="mt-2 text-base text-slate-600">Live request and agent status for this backend process.</p></div>
      <button onClick={() => void refresh()} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"><RefreshCw className="h-4 w-4" />Refresh</button>
    </header>
    {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{error}</div>}
    {loading ? <div className="rounded-xl border border-slate-200 bg-white p-8 text-base text-slate-600">Loading current runtime metrics…</div> : <>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(({ title, value, icon: Icon }) => <div key={title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><p className="text-sm font-semibold text-slate-600">{title}</p><Icon className="h-5 w-5 text-indigo-600" /></div><p className="mt-3 text-2xl font-bold text-slate-950">{value}</p></div>)}</section>
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="text-lg font-semibold text-slate-900">Agent executions</h2><p className="mt-1 text-sm text-slate-500">Counts across persisted project analysis runs.</p><div className="mt-4 grid grid-cols-2 gap-3">{Object.entries(metrics?.agent_runs || {}).map(([name, count]: [string, any]) => <div key={name} className="rounded-xl bg-slate-50 px-4 py-3"><p className="text-sm capitalize text-slate-600">{name}</p><p className="mt-1 text-xl font-bold text-slate-900">{count}</p></div>)}</div></div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="text-lg font-semibold text-slate-900">Most requested routes</h2><p className="mt-1 text-sm text-slate-500">Request and server error counts for this backend process.</p><div className="mt-4 space-y-2">{Object.entries(metrics?.routes || {}).sort((a: any, b: any) => b[1].requests - a[1].requests).slice(0, 8).map(([route, stats]: [string, any]) => <div key={route} className="flex items-center justify-between gap-4 rounded-lg border border-slate-100 px-3 py-2 text-sm"><span className="truncate font-mono text-slate-700">{route}</span><span className="shrink-0 text-slate-500">{stats.requests} req · {stats.errors} errors</span></div>)}</div></div>
      </section>
      <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">{metrics?.scope}. {metrics?.limitation}</p>
    </>}
  </main>;
}
