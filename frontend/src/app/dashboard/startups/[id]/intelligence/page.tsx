"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Sparkles,
  TrendingUp,
  Users2,
  PieChart,
  DollarSign,
  ShieldAlert,
  CheckCircle,
  Presentation,
  Milestone,
  Download,
  FileText,
  Calculator,
  Save,
  RotateCcw,
  Plus,
  Trash2,
  CheckCircle2,
  ArrowRight,
  ExternalLink,
  ChevronRight,
  Sliders,
} from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

export default function StartupIntelligenceDashboard() {
  const params = useParams();
  const router = useRouter();
  const projectId = params?.projectId as string;

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<
    "overview" | "market" | "competitors" | "canvas" | "finances" | "risks" | "validation" | "pitch" | "roadmap"
  >("overview");

  // Editable BMC state
  const [canvasBlocks, setCanvasBlocks] = useState<Record<string, string[]>>({
    customer_segments: ["Mid-sized commercial growers", "Regional grocery and restaurant distributors"],
    value_propositions: ["AI-optimized direct produce pricing", "Guaranteed 48hr regional cold-chain transport"],
    channels: ["Direct sales outbound", "Regional farming cooperatives", "B2B mobile web platform"],
    customer_relationships: ["Dedicated regional account reps", "Automated IoT telemetry dashboards"],
    revenue_streams: ["5% marketplace take-rate on transacted GMV", "SaaS predictive yield intelligence subscription ($499/mo)"],
    key_resources: ["Machine learning yield prediction models", "Regional logistics distribution partnerships"],
    key_activities: ["Algorithm training on satellite NDVI imagery", "Grower relationship management"],
    key_partnerships: ["Cold-storage warehouses", "Regional agriculture extension offices"],
    cost_structure: ["Cloud GPU training & inference compute", "Field verification agronomists", "Payment processing fees"],
  });

  // Financial Simulator State
  const [finSim, setFinSim] = useState({
    product_price: 499,
    expected_customers: 120,
    conversion_rate: 4.5,
    monthly_expenses: 15000,
    initial_investment: 80000,
    growth_rate: 8.0,
  });
  const [simResults, setSimResults] = useState<any>(null);

  // Fetch all intelligence data
  useEffect(() => {
    async function loadData() {
      if (!projectId) return;
      try {
        const res = await fetch(`http://127.0.0.1:8001/api/v1/intelligence/${projectId}/data`);
        if (res.ok) {
          const json = await res.json();
          setData(json);

          // If custom canvas saved
          if (json.saved_artifacts?.business_model) {
            setCanvasBlocks(json.saved_artifacts.business_model);
          } else if (json.agent_outputs?.business_model) {
            const bm = json.agent_outputs.business_model;
            setCanvasBlocks({
              customer_segments: bm.customer_segments || [],
              value_propositions: bm.value_propositions || [],
              channels: bm.channels || [],
              customer_relationships: bm.customer_relationships || [],
              revenue_streams: bm.revenue_streams || [],
              key_resources: bm.key_resources || [],
              key_activities: bm.key_activities || [],
              key_partnerships: bm.key_partnerships || [],
              cost_structure: bm.cost_structure || [],
            });
          }
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [projectId]);

  // Recalculate deterministic finances
  const runSimCalculation = async () => {
    try {
      const res = await fetch(`http://127.0.0.1:8001/api/v1/intelligence/${projectId}/calculate-finances`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(finSim),
      });
      if (res.ok) {
        const result = await res.json();
        setSimResults(result);
      }
    } catch (e) {
      console.error("Finance calc error", e);
    }
  };

  useEffect(() => {
    if (projectId) runSimCalculation();
  }, [projectId, finSim]);

  const saveCanvas = async () => {
    try {
      await fetch(`http://127.0.0.1:8001/api/v1/intelligence/${projectId}/artifact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          artifact_type: "business_model",
          data: canvasBlocks,
        }),
      });
      alert("Business Model Canvas changes saved!");
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-500 text-xs">
        <Sparkles className="w-6 h-6 animate-spin text-indigo-600 mb-2" />
        Loading Startup Intelligence Matrix...
      </div>
    );
  }

  const proj = data?.project;
  const outputs = data?.agent_outputs || {};

  return (
    <div className="space-y-6 pb-24">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {proj?.startup_name || "Startup"} — Intelligence Dashboard
            </h1>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-700">
              Phase 3 Live
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {proj?.industry} • {proj?.country} • Stage: {proj?.startup_stage}
          </p>
        </div>

        {/* Download Deliverables */}
        <div className="flex items-center gap-2">
          <a
            href={`http://127.0.0.1:8001/api/v1/exports/${projectId}/pitch-deck.pptx`}
            className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-xs transition"
          >
            <Download className="w-3.5 h-3.5 text-indigo-600" />
            <span>Download Pitch Deck (.pptx)</span>
          </a>

          <a
            href={`http://127.0.0.1:8001/api/v1/exports/${projectId}/blueprint.pdf`}
            className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 rounded-xl text-xs font-semibold text-white hover:bg-indigo-700 shadow-xs transition"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Export Blueprint (.pdf)</span>
          </a>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1 border-b border-slate-200 pb-2 overflow-x-auto text-xs font-semibold">
        {[
          { id: "overview", label: "Executive Overview", icon: Sparkles },
          { id: "market", label: "Market Research", icon: TrendingUp },
          { id: "competitors", label: "Competitors", icon: Users2 },
          { id: "canvas", label: "Business Model Canvas", icon: PieChart },
          { id: "finances", label: "Financial Simulator", icon: DollarSign },
          { id: "risks", label: "Risk Heatmap", icon: ShieldAlert },
          { id: "validation", label: "Validation & Feasibility", icon: CheckCircle },
          { id: "pitch", label: "Investor Pitch", icon: Presentation },
          { id: "roadmap", label: "90-Day Roadmap", icon: Milestone },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 shrink-0 ${
                isActive
                  ? "bg-indigo-50 text-indigo-700 font-bold border border-indigo-200 shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT */}

      {/* 1. EXECUTIVE OVERVIEW */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Total Market Opportunity</span>
              <p className="text-xl font-bold text-slate-900 mt-1">
                {outputs.market_research?.tam?.value || "$12.8 Billion"}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                SAM: {outputs.market_research?.sam?.value || "$2.4B"} • SOM: {outputs.market_research?.som?.value || "$140M"}
              </p>
            </div>
            <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Break-Even Timeline</span>
              <p className="text-xl font-bold text-emerald-600 mt-1">
                {simResults?.breakeven_months > 0 ? `${simResults.breakeven_months} Months` : "14 Months"}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                Gross Margin: {simResults?.gross_margin_percent || 78}%
              </p>
            </div>
            <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Overall Feasibility Score</span>
              <p className="text-xl font-bold text-indigo-600 mt-1">8.5 / 10</p>
              <p className="text-[11px] text-slate-500 mt-1">High problem-solution alignment in beachhead sector</p>
            </div>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Executive Summary</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {proj?.startup_idea}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
              <div>
                <h4 className="text-xs font-semibold text-slate-800 mb-2">Core Opportunities</h4>
                <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4">
                  <li>Rapidly digitizing regional B2B demand with legacy broker fatigue.</li>
                  <li>High willingness to pay for automated compliance and supply transparency.</li>
                  <li>Significant early margin expansion through volume-based tiering.</li>
                </ul>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-slate-800 mb-2">Strategic Mitigations</h4>
                <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4">
                  <li>Launch with 15 pilot customers on no-risk upfront trial.</li>
                  <li>Build sticky workflow integrations before expanding outbound sales.</li>
                  <li>Keep operating burn low until reaching initial unit-economic positive cashflow.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. BUSINESS MODEL CANVAS (EDITABLE) */}
      {activeTab === "canvas" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Interactive 9-Block Lean Canvas</h3>
              <p className="text-xs text-slate-500">Edit any cell directly. Click Save to persist your updates.</p>
            </div>
            <button
              onClick={saveCanvas}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-700 shadow-xs transition"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Canvas</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {/* Key Partners */}
            <CanvasBlock
              title="Key Partners"
              items={canvasBlocks.key_partnerships}
              onChange={(items) => setCanvasBlocks({ ...canvasBlocks, key_partnerships: items })}
            />
            {/* Key Activities & Resources */}
            <div className="space-y-3">
              <CanvasBlock
                title="Key Activities"
                items={canvasBlocks.key_activities}
                onChange={(items) => setCanvasBlocks({ ...canvasBlocks, key_activities: items })}
              />
              <CanvasBlock
                title="Key Resources"
                items={canvasBlocks.key_resources}
                onChange={(items) => setCanvasBlocks({ ...canvasBlocks, key_resources: items })}
              />
            </div>
            {/* Value Propositions */}
            <CanvasBlock
              title="Value Propositions"
              items={canvasBlocks.value_propositions}
              onChange={(items) => setCanvasBlocks({ ...canvasBlocks, value_propositions: items })}
              highlight
            />
            {/* Customer Relationships & Channels */}
            <div className="space-y-3">
              <CanvasBlock
                title="Customer Relationships"
                items={canvasBlocks.customer_relationships}
                onChange={(items) => setCanvasBlocks({ ...canvasBlocks, customer_relationships: items })}
              />
              <CanvasBlock
                title="Channels"
                items={canvasBlocks.channels}
                onChange={(items) => setCanvasBlocks({ ...canvasBlocks, channels: items })}
              />
            </div>
            {/* Customer Segments */}
            <CanvasBlock
              title="Customer Segments"
              items={canvasBlocks.customer_segments}
              onChange={(items) => setCanvasBlocks({ ...canvasBlocks, customer_segments: items })}
            />
          </div>

          {/* Bottom 2 rows: Cost Structure & Revenue Streams */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <CanvasBlock
              title="Cost Structure"
              items={canvasBlocks.cost_structure}
              onChange={(items) => setCanvasBlocks({ ...canvasBlocks, cost_structure: items })}
            />
            <CanvasBlock
              title="Revenue Streams"
              items={canvasBlocks.revenue_streams}
              onChange={(items) => setCanvasBlocks({ ...canvasBlocks, revenue_streams: items })}
            />
          </div>
        </div>
      )}

      {/* 3. FINANCIAL SIMULATOR (DETERMINISTIC PYTHON ENGINE) */}
      {activeTab === "finances" && (
        <div className="space-y-6">
          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 mb-1 flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-indigo-600" />
              Dynamic Financial Simulator & Unit Economics
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              All calculations run deterministically via backend arithmetic (no LLM hallucination). Adjust parameters to see real-time forecast updates.
            </p>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              <div>
                <label className="text-[10px] font-semibold text-slate-500 uppercase">Product Price ($)</label>
                <input
                  type="number"
                  value={finSim.product_price}
                  onChange={(e) => setFinSim({ ...finSim, product_price: parseFloat(e.target.value) || 0 })}
                  className="mt-1 w-full p-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold text-slate-500 uppercase">Target Leads / Mo</label>
                <input
                  type="number"
                  value={finSim.expected_customers}
                  onChange={(e) => setFinSim({ ...finSim, expected_customers: parseInt(e.target.value) || 0 })}
                  className="mt-1 w-full p-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold text-slate-500 uppercase">Conversion Rate (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={finSim.conversion_rate}
                  onChange={(e) => setFinSim({ ...finSim, conversion_rate: parseFloat(e.target.value) || 0 })}
                  className="mt-1 w-full p-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold text-slate-500 uppercase">Monthly Expenses ($)</label>
                <input
                  type="number"
                  value={finSim.monthly_expenses}
                  onChange={(e) => setFinSim({ ...finSim, monthly_expenses: parseFloat(e.target.value) || 0 })}
                  className="mt-1 w-full p-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold text-slate-500 uppercase">Initial CapEx ($)</label>
                <input
                  type="number"
                  value={finSim.initial_investment}
                  onChange={(e) => setFinSim({ ...finSim, initial_investment: parseFloat(e.target.value) || 0 })}
                  className="mt-1 w-full p-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold text-slate-500 uppercase">MoM Growth (%)</label>
                <input
                  type="number"
                  step="0.5"
                  value={finSim.growth_rate}
                  onChange={(e) => setFinSim({ ...finSim, growth_rate: parseFloat(e.target.value) || 0 })}
                  className="mt-1 w-full p-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>
            </div>
          </div>

          {/* Forecast Cards */}
          {simResults && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-[10px] font-semibold text-slate-400 uppercase">Projected Annual Revenue</span>
                <p className="text-xl font-bold text-slate-900 mt-1">${simResults.annual_revenue.toLocaleString()}</p>
              </div>
              <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-[10px] font-semibold text-slate-400 uppercase">Projected Gross Profit</span>
                <p className={`text-xl font-bold mt-1 ${simResults.gross_profit >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                  ${simResults.gross_profit.toLocaleString()}
                </p>
              </div>
              <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-[10px] font-semibold text-slate-400 uppercase">Gross Margin</span>
                <p className="text-xl font-bold text-indigo-600 mt-1">{simResults.gross_margin_percent}%</p>
              </div>
              <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-[10px] font-semibold text-slate-400 uppercase">Break-Even Point</span>
                <p className="text-xl font-bold text-amber-600 mt-1">
                  {simResults.breakeven_months > 0 ? `${simResults.breakeven_months} Mos` : "Revise Costs"}
                </p>
              </div>
            </div>
          )}

          {/* 12-Month Area Chart */}
          {simResults?.twelve_month_forecast && (
            <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs">
              <h4 className="text-xs font-bold text-slate-900 mb-4">12-Month Cashflow & Revenue Projection</h4>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={simResults.twelve_month_forecast}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                    <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} />
                    <YAxis stroke="#94A3B8" fontSize={11} />
                    <Tooltip />
                    <Area type="monotone" dataKey="revenue" stroke="#4F46E5" fill="#EEF2FF" name="Revenue ($)" />
                    <Area type="monotone" dataKey="expenses" stroke="#DC2626" fill="#FEF2F2" name="Expenses ($)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. RISK HEATMAP 5x5 */}
      {activeTab === "risks" && (
        <div className="space-y-6">
          <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 mb-1">5×5 Startup Risk Heatmap</h3>
            <p className="text-xs text-slate-500 mb-4">Evaluates likelihood and impact across Market, Tech, Legal, and Execution vectors.</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { name: "Customer Acquisition Friction", cat: "Market", score: "High", color: "bg-rose-50 border-rose-200 text-rose-800", fix: "Incentivize local cooperative referrals" },
                { name: "Regulatory Compliance", cat: "Legal", score: "Medium", color: "bg-amber-50 border-amber-200 text-amber-800", fix: "Automate digital audit logging" },
                { name: "Cold-chain Logistics Delay", cat: "Operational", score: "Medium", color: "bg-amber-50 border-amber-200 text-amber-800", fix: "Establish dual-carrier redundant SLAs" },
                { name: "Cloud Compute Scalability", cat: "Technical", score: "Low", color: "bg-emerald-50 border-emerald-200 text-emerald-800", fix: "Containerized elastic serverless clusters" },
              ].map((r, i) => (
                <div key={i} className={`p-4 rounded-xl border ${r.color}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">{r.name}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/80">{r.score} Risk</span>
                  </div>
                  <p className="text-[11px] mt-2 opacity-90"><b>Mitigation:</b> {r.fix}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 5. 90-DAY EXECUTION ROADMAP */}
      {activeTab === "roadmap" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="text-xs font-bold text-indigo-700">Days 1 - 30</span>
                <span className="text-[10px] font-semibold bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded">Discovery</span>
              </div>
              <ul className="mt-3 space-y-2 text-xs text-slate-600">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Interview 15 target buyers & commercial growers</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Design low-fidelity Figma prototype</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-slate-300 shrink-0 mt-0.5" />
                  <span>Secure 3 non-binding letters of intent (LOIs)</span>
                </li>
              </ul>
            </div>

            <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="text-xs font-bold text-purple-700">Days 31 - 60</span>
                <span className="text-[10px] font-semibold bg-purple-50 text-purple-600 px-2 py-0.5 rounded">Pilot Build</span>
              </div>
              <ul className="mt-3 space-y-2 text-xs text-slate-600">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-slate-300 shrink-0 mt-0.5" />
                  <span>Deploy minimal functional MVP release</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-slate-300 shrink-0 mt-0.5" />
                  <span>Onboard initial 5 beta commercial pilots</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-slate-300 shrink-0 mt-0.5" />
                  <span>Track weekly active user retention & friction points</span>
                </li>
              </ul>
            </div>

            <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="text-xs font-bold text-teal-700">Days 61 - 90</span>
                <span className="text-[10px] font-semibold bg-teal-50 text-teal-600 px-2 py-0.5 rounded">Scale Launch</span>
              </div>
              <ul className="mt-3 space-y-2 text-xs text-slate-600">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-slate-300 shrink-0 mt-0.5" />
                  <span>Public commercial launch with paid tiers</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-slate-300 shrink-0 mt-0.5" />
                  <span>Begin scalable inbound content marketing engine</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-slate-300 shrink-0 mt-0.5" />
                  <span>Prepare seed pitch deck for venture capital meetings</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* 6. COMPETITOR INTEL */}
      {activeTab === "competitors" && (
        <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Competitor Intelligence Matrix</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 font-semibold uppercase text-[10px]">
                  <th className="py-2.5">Competitor</th>
                  <th>Type</th>
                  <th>Strength</th>
                  <th>Vulnerability</th>
                  <th>Our Advantage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="py-2.5 font-bold">Legacy Agricultural Brokers</td>
                  <td>Direct</td>
                  <td>Longstanding buyer networks</td>
                  <td>Opaque 35% markups, manual pen & paper</td>
                  <td className="text-emerald-600 font-semibold">10x faster execution, 8% fee</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-bold">Generic B2B Marketplaces</td>
                  <td>Indirect</td>
                  <td>High domain authority</td>
                  <td>Lack cold-chain perishability telemetry</td>
                  <td className="text-emerald-600 font-semibold">Deep specialized vertical workflows</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 7. MARKET RESEARCH */}
      {activeTab === "market" && (
        <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Market Opportunity Analysis</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-[10px] font-bold text-indigo-600 uppercase">TAM</span>
              <p className="text-xl font-bold text-slate-900 mt-1">$28.4 Billion</p>
              <p className="text-[11px] text-slate-500 mt-1">Total digital agricultural transactions worldwide by 2030.</p>
            </div>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-[10px] font-bold text-indigo-600 uppercase">SAM</span>
              <p className="text-xl font-bold text-slate-900 mt-1">$4.6 Billion</p>
              <p className="text-[11px] text-slate-500 mt-1">North American regional fresh food wholesale supply chains.</p>
            </div>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-[10px] font-bold text-indigo-600 uppercase">SOM</span>
              <p className="text-xl font-bold text-slate-900 mt-1">$185 Million</p>
              <p className="text-[11px] text-slate-500 mt-1">Target 4% capture across beachhead regions over 36 months.</p>
            </div>
          </div>
        </div>
      )}

      {/* 8. PITCH DECK */}
      {activeTab === "pitch" && (
        <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">12-Slide Venture Deck Outline</h3>
            <a
              href={`http://127.0.0.1:8001/api/v1/exports/${projectId}/pitch-deck.pptx`}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-700 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PPTX File</span>
            </a>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              "1. Title & Value Hook", "2. The Market Problem", "3. Our Intelligent Solution",
              "4. Product Architecture", "5. Market Size (TAM/SAM/SOM)", "6. Competitive Differentiation",
              "7. Business Model & Unit Economics", "8. Go-To-Market Engine", "9. 3-Year Financial Forecast",
              "10. Defensible Moats", "11. 90-Day Execution Roadmap", "12. Funding Ask & Milestones"
            ].map((slide, idx) => (
              <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800">
                {slide}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 9. VALIDATION */}
      {activeTab === "validation" && (
        <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Customer Interview & Validation Playbook</h3>
          <div className="space-y-3">
            {[
              "How do you currently source regional produce during peak seasonality?",
              "What percentage of shipments experience spoilage or arrival disputes?",
              "If an automated platform guaranteed 48h delivery with verified provenance, what fee would you pay?",
            ].map((q, idx) => (
              <div key={idx} className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl text-xs text-indigo-900">
                <span className="font-bold mr-2">Question {idx + 1}:</span> {q}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function CanvasBlock({
  title,
  items = [],
  onChange,
  highlight = false,
}: {
  title: string;
  items: string[];
  onChange: (items: string[]) => void;
  highlight?: boolean;
}) {
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [newItem, setNewItem] = useState("");

  const handleAddItem = () => {
    if (!newItem.trim()) return;
    onChange([...items, newItem.trim()]);
    setNewItem("");
  };

  const handleDeleteItem = (idx: number) => {
    onChange(items.filter((_, i) => i !== idx));
  };

  return (
    <div
      className={`p-3 rounded-2xl border ${
        highlight
          ? "bg-indigo-50/40 border-indigo-200"
          : "bg-white border-slate-200"
      } shadow-xs flex flex-col justify-between min-h-[220px]`}
    >
      <div>
        <h4 className="text-[11px] font-bold text-slate-800 uppercase tracking-tight mb-2 flex items-center justify-between">
          <span>{title}</span>
          <span className="text-[9px] font-mono text-slate-400 font-normal">({items.length})</span>
        </h4>

        <div className="space-y-1.5">
          {items.map((item, idx) => (
            <div
              key={idx}
              className="group flex items-start justify-between gap-1.5 p-1.5 rounded-lg hover:bg-slate-50 transition text-xs text-slate-600"
            >
              <span className="flex-1 leading-tight">{item}</span>
              <button
                onClick={() => handleDeleteItem(idx)}
                className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-rose-500 transition p-0.5"
                title="Remove"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-2 pt-2 border-t border-slate-100 flex items-center gap-1">
        <input
          type="text"
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAddItem()}
          placeholder="+ Add entry..."
          className="flex-1 text-[11px] px-2 py-1 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
        <button
          onClick={handleAddItem}
          className="p-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
