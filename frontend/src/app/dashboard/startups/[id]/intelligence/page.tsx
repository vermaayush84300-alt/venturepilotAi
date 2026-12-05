"use client";

import React, { useState, useEffect, useCallback } from "react";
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
import { API_BASE_URL, api } from "@/services/api";

export default function StartupIntelligenceDashboard() {
  const params = useParams();
  const router = useRouter();
  const projectId = params?.id as string;

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<
    "overview" | "market" | "competitors" | "canvas" | "finances" | "risks" | "validation" | "pitch" | "roadmap"
  >("overview");

  // Editable BMC state
  const [canvasBlocks, setCanvasBlocks] = useState<Record<string, string[]>>({
    customer_segments: [], value_propositions: [], channels: [], customer_relationships: [],
    revenue_streams: [], key_resources: [], key_activities: [], key_partnerships: [], cost_structure: [],
  });

  // Financial Simulator State
  const [finSim, setFinSim] = useState({
    product_price: 0,
    expected_customers: 0,
    conversion_rate: 0,
    monthly_expenses: 0,
    initial_investment: 0,
    growth_rate: 0,
  });
  const [simResults, setSimResults] = useState<any>(null);

  const currency = data?.project?.currency || "INR";
  const formatMoney = (value: number) => new Intl.NumberFormat(undefined, {
    style: "currency", currency, maximumFractionDigits: 0,
  }).format(Number(value || 0));

  // Fetch all intelligence data
  useEffect(() => {
    async function loadData() {
      if (!projectId) return;
      try {
        const json = await api.getIntelligenceData(projectId);
        setData(json);
        if (json.saved_artifacts?.financial_plan?.result) setSimResults(json.saved_artifacts.financial_plan.result);
          setFinSim((current) => ({
            ...current,
            ...(json.saved_artifacts?.financial_plan?.assumptions || {}),
            initial_investment: json.saved_artifacts?.financial_plan?.assumptions?.initial_investment ?? json.project?.available_budget ?? current.initial_investment,
          }));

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
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [projectId]);

  // Recalculate deterministic finances
  const runSimCalculation = useCallback(async () => {
    try {
      const result = await api.calculateFinances(projectId, finSim);
      setSimResults(result);
      await api.saveArtifact(projectId, "financial_plan", {
        currency, assumptions: finSim, result,
      });
    } catch (e) {
      console.error("Finance calc error", e);
    }
  }, [finSim, projectId, currency]);

  const saveCanvas = async () => {
    try {
      await api.saveArtifact(projectId, "business_model", canvasBlocks);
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
            href={`${API_BASE_URL}/exports/${projectId}/pitch-deck.pptx`}
            className="flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-xs transition"
          >
            <Download className="w-3.5 h-3.5 text-indigo-600" />
            <span>Download Pitch Deck (.pptx)</span>
          </a>

          <a
            href={`${API_BASE_URL}/exports/${projectId}/blueprint.pdf`}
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
                {outputs.market_research?.tam?.value || outputs.market_research?.tam?.size || "Not available"}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                SAM: {outputs.market_research?.sam?.value || "Not available"} • SOM: {outputs.market_research?.som?.value || "Not available"}
              </p>
            </div>
            <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Break-Even Timeline</span>
              <p className="text-xl font-bold text-emerald-600 mt-1">
                {simResults ? (simResults.breakeven_months > 0 ? `${simResults.breakeven_months} Months` : "Not reached") : "Not calculated"}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                {simResults ? `Operating margin: ${simResults.operating_margin_percent}%` : "Enter assumptions to calculate"}
              </p>
            </div>
            <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Overall Feasibility Score</span>
              <p className="text-xl font-bold text-indigo-600 mt-1">{outputs.validation_analysis?.overall_score ?? "Not assessed"}</p>
              <p className="text-[11px] text-slate-500 mt-1">{outputs.validation_analysis?.feasibility_summary || "Run an analysis to assess feasibility"}</p>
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
                  {(outputs.market_research?.opportunities || []).map((item: string, index: number) => <li key={index}>{item}</li>)}
                  {!outputs.market_research?.opportunities?.length && <li>Research has not identified opportunities yet.</li>}
                </ul>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-slate-800 mb-2">Strategic Mitigations</h4>
                <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4">
                  {(outputs.risk_analysis?.mitigation_strategy || []).map((item: string, index: number) => <li key={index}>{item}</li>)}
                  {!outputs.risk_analysis?.mitigation_strategy?.length && <li>No mitigations available yet.</li>}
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
              Enter your assumptions, then calculate an illustrative forecast. Values are based on your inputs and are not verified business results.
            </p>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              <div>
                <label className="text-[10px] font-semibold text-slate-500 uppercase">Product Price ({currency})</label>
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
                <label className="text-[10px] font-semibold text-slate-500 uppercase">Monthly Expenses ({currency})</label>
                <input
                  type="number"
                  value={finSim.monthly_expenses}
                  onChange={(e) => setFinSim({ ...finSim, monthly_expenses: parseFloat(e.target.value) || 0 })}
                  className="mt-1 w-full p-2 text-xs border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold text-slate-500 uppercase">Starting Capital ({currency})</label>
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
            <button type="button" onClick={runSimCalculation} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">
              <Calculator className="h-4 w-4" /> Calculate forecast
            </button>
          </div>

          {/* Forecast Cards */}
          {simResults && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-[10px] font-semibold text-slate-400 uppercase">Projected Annual Revenue</span>
                <p className="text-xl font-bold text-slate-900 mt-1">{formatMoney(simResults.annual_revenue)}</p>
              </div>
              <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-[10px] font-semibold text-slate-400 uppercase">Projected Operating Profit</span>
                <p className={`text-xl font-bold mt-1 ${simResults.operating_profit >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                  {formatMoney(simResults.operating_profit)}
                </p>
              </div>
              <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-[10px] font-semibold text-slate-400 uppercase">Operating Margin</span>
                <p className="text-xl font-bold text-indigo-600 mt-1">{simResults.operating_margin_percent}%</p>
              </div>
              <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
                <span className="text-[10px] font-semibold text-slate-400 uppercase">Operating Break-Even</span>
                <p className="text-xl font-bold text-amber-600 mt-1">
                  {simResults.breakeven_months > 0 ? `Month ${simResults.breakeven_months}` : "Not in 12 months"}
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
            {(outputs.execution_roadmap?.milestones || []).map((milestone: any, index: number) => (
              <div key={index} className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
                <p className="text-xs font-bold text-indigo-700">{milestone.days_range}</p>
                <h4 className="mt-2 text-base font-semibold text-slate-900">{milestone.title}</h4>
                <p className="mt-2 text-sm text-slate-600">{milestone.description}</p>
                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600">{(milestone.deliverables || []).map((item: string, itemIndex: number) => <li key={itemIndex}>{item}</li>)}</ul>
              </div>
            ))}
            {!outputs.execution_roadmap?.milestones?.length && <p className="text-sm text-slate-600">No execution roadmap has been generated for this startup yet.</p>}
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
                {[...(outputs.competitor_analysis?.direct_competitors || []).map((item: any) => ({ ...item, type: "Direct" })), ...(outputs.competitor_analysis?.indirect_competitors || []).map((item: any) => ({ ...item, type: "Indirect" }))].map((item: any, index: number) => (
                  <tr key={index}>
                    <td className="py-2.5 font-bold">{item.name || "Unnamed competitor"}</td><td>{item.type}</td>
                    <td>{Array.isArray(item.strengths) ? item.strengths.join("; ") : item.strengths || item.description || "Not available"}</td>
                    <td>{Array.isArray(item.weaknesses) ? item.weaknesses.join("; ") : item.weaknesses || "Not established"}</td>
                    <td className="text-emerald-600 font-semibold">{outputs.competitor_analysis?.differentiation_strategy?.join("; ") || "Not assessed"}</td>
                  </tr>
                ))}
                {!outputs.competitor_analysis?.direct_competitors?.length && !outputs.competitor_analysis?.indirect_competitors?.length && <tr><td className="py-3" colSpan={5}>No competitor research is available for this startup yet.</td></tr>}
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
            {(["tam", "sam", "som"] as const).map((key) => {
              const item = outputs.market_research?.[key] || {};
              return <div key={key} className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[10px] font-bold text-indigo-600 uppercase">{key}</span>
                <p className="text-xl font-bold text-slate-900 mt-1">{item.value || item.size || "Not available"}</p>
                <p className="text-[11px] text-slate-500 mt-1">{item.methodology || item.description || "No calculation details supplied"}</p>
              </div>;
            })}
          </div>
          {outputs.market_research?.market_overview && <p className="text-sm leading-relaxed text-slate-700">{outputs.market_research.market_overview}</p>}
          {(outputs.market_research?.sources || []).length > 0 && <ul className="space-y-2">{outputs.market_research.sources.map((source: any, index: number) => <li key={index}><a className="text-sm text-indigo-700 underline" href={source.url} target="_blank" rel="noreferrer">{source.title || source.url}</a></li>)}</ul>}
        </div>
      )}

      {/* 8. PITCH DECK */}
      {activeTab === "pitch" && (
        <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">{outputs.pitch_outline?.deck_title || "Investor pitch outline"} · {outputs.pitch_outline?.slides?.length || 0} slides</h3>
            <a
              href={`${API_BASE_URL}/exports/${projectId}/pitch-deck.pptx`}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-700 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PPTX File</span>
            </a>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {(outputs.pitch_outline?.slides || []).map((slide: any, idx: number) => (
              <div key={idx} className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-sm text-slate-800">
                <h4 className="font-semibold">{slide.slide_number}. {slide.title}</h4>
                <ul className="mt-2 list-disc space-y-1 pl-5">{(slide.key_points || []).map((point: string, index: number) => <li key={index}>{point}</li>)}</ul>
              </div>
            ))}
            {!outputs.pitch_outline?.slides?.length && <p className="text-sm text-slate-600">Run an analysis to generate this startup's deck outline. A funding slide is included only when an amount was provided.</p>}
          </div>
        </div>
      )}

      {/* 9. VALIDATION */}
      {activeTab === "validation" && (
        <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Customer Interview & Validation Playbook</h3>
          <div className="space-y-3">
            {(outputs.validation_analysis?.customer_interview_questions || []).map((item: any, idx: number) => (
              <div key={idx} className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl text-xs text-indigo-900">
                <span className="font-bold mr-2">Question {idx + 1}:</span> {typeof item === "string" ? item : item.question}
              </div>
            ))}
            {!outputs.validation_analysis?.customer_interview_questions?.length && <p className="text-sm text-slate-600">Run an analysis to generate interview questions based on this startup's idea and audience.</p>}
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
