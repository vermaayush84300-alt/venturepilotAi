"use client";

import React, { useMemo, useState } from "react";
import { AgentPageView } from "@/components/agents/AgentPageView";
import { TrendingUp, Check } from "lucide-react";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

function parseMarketValue(value: unknown): number | null {
  if (typeof value !== "string" && typeof value !== "number") return null;
  const match = String(value).replace(/,/g, "").match(/([0-9]+(?:\.[0-9]+)?)\s*(trillion|tn|t|billion|bn|b|million|mn|m|crore|lakh)?/i);
  if (!match) return null;
  const amount = Number(match[1]);
  const unit = (match[2] || "").toLowerCase();
  const multiplier = unit === "trillion" || unit === "tn" || unit === "t" ? 1e12
    : unit === "billion" || unit === "bn" || unit === "b" ? 1e9
    : unit === "million" || unit === "mn" || unit === "m" ? 1e6
    : unit === "crore" ? 1e7 : unit === "lakh" ? 1e5 : 1;
  return Number.isFinite(amount) ? amount * multiplier : null;
}

function MarketProjection({ tam, currency }: { tam: any; currency: string }) {
  const [growth, setGrowth] = useState(5);
  const [years, setYears] = useState(5);
  const base = parseMarketValue(tam?.value || tam?.size);
  const chartData = useMemo(() => {
    if (base == null) return [];
    const lowerGrowth = Math.max(0, growth - 3);
    const higherGrowth = growth + 3;
    return Array.from({ length: years + 1 }, (_, year) => ({
      year: `Year ${year}`,
      conservative: Math.round(base * (1 + lowerGrowth / 100) ** year),
      selected: Math.round(base * (1 + growth / 100) ** year),
      faster: Math.round(base * (1 + higherGrowth / 100) ** year),
    }));
  }, [base, growth, years]);
  const safeCurrency = /^[A-Z]{3}$/.test(currency || "") ? currency : "INR";
  const formatter = useMemo(() => new Intl.NumberFormat(undefined, {
    style: "currency", currency: safeCurrency, notation: "compact", maximumFractionDigits: 1,
  }), [safeCurrency]);

  return <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 xl:p-7">
    <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-[minmax(260px,0.75fr)_minmax(0,2fr)]">
      <div className="flex flex-col justify-center rounded-xl bg-slate-50 p-5 sm:p-6">
        <h3 className="text-xl font-semibold text-slate-900">Market size scenario</h3>
        <p className="mt-2 text-base leading-relaxed text-slate-600">Explore how the sourced TAM changes under different growth assumptions. These are illustrative estimates, not reported market data.</p>
        <div className="mt-8 space-y-7">
          <label className="block text-base font-semibold text-slate-800">Annual growth assumption <span className="float-right text-brand-700">{growth}%</span>
            <input aria-label="Annual market growth assumption" className="mt-3 block w-full accent-indigo-600" type="range" min="0" max="30" step="1" value={growth} onChange={(event) => setGrowth(Number(event.target.value))} />
            <span className="mt-1 flex justify-between text-sm font-normal text-slate-500"><span>0%</span><span>30%</span></span>
          </label>
          <label className="block text-base font-semibold text-slate-800">Projection timeframe <span className="float-right text-brand-700">{years} years</span>
            <input aria-label="Projection timeframe" className="mt-3 block w-full accent-indigo-600" type="range" min="1" max="10" step="1" value={years} onChange={(event) => setYears(Number(event.target.value))} />
            <span className="mt-1 flex justify-between text-sm font-normal text-slate-500"><span>1 year</span><span>10 years</span></span>
          </label>
        </div>
        {base != null && <div className="mt-8 rounded-lg border border-indigo-100 bg-white p-4">
          <p className="text-sm font-medium text-slate-500">Starting TAM</p><p className="mt-1 text-2xl font-bold text-slate-900">{formatter.format(base)}</p>
          <p className="mt-3 text-sm text-slate-600">Selected scenario at year {years}</p><p className="text-xl font-semibold text-indigo-700">{formatter.format(chartData[years]?.selected || base)}</p>
        </div>}
        {tam?.methodology && <p className="mt-5 text-sm leading-relaxed text-slate-500">TAM method: {tam.methodology}</p>}
      </div>
      <div className="min-w-0 rounded-xl border border-slate-100 bg-white p-2 sm:p-4">
        <h4 className="px-3 pt-2 text-lg font-semibold text-slate-900">Projected market size</h4>
        {chartData.length ? <div className="mt-2 h-[420px] w-full sm:h-[480px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 20, right: 28, bottom: 12, left: 12 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" tick={{ fontSize: 14 }} />
              <YAxis width={72} tickFormatter={(value) => new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 }).format(value)} />
              <Tooltip formatter={(value) => formatter.format(Number(value))} />
              <Legend verticalAlign="bottom" height={36} />
              <Line type="monotone" dataKey="conservative" name={`Lower (${Math.max(0, growth - 3)}%)`} stroke="#94a3b8" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 7 }} />
              <Line type="monotone" dataKey="selected" name={`Selected (${growth}%)`} stroke="#4f46e5" strokeWidth={4} dot={{ r: 5 }} activeDot={{ r: 8 }} />
              <Line type="monotone" dataKey="faster" name={`Higher (${growth + 3}%)`} stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 7 }} />
            </LineChart>
          </ResponsiveContainer>
        </div> : <div className="mt-4 flex h-[420px] items-center justify-center rounded-lg bg-amber-50 p-8 text-center text-base text-amber-900 sm:h-[480px]">A numeric TAM estimate is needed to draw a projection. Add a sourced figure in market research and refresh the analysis.</div>}
      </div>
    </div>
  </section>;
}

export default function MarketResearchPage() {
  return (
    <AgentPageView
      agentKey="market_research"
      moduleTitle="Market Research Intelligence"
      agentName="Market Research Agent"
      tagline="Autonomous TAM, SAM, SOM Sizing & Industry Macro Analysis"
      icon={TrendingUp}
      overview="Calculates total addressable market (TAM), serviceable addressable market (SAM), and serviceable obtainable market (SOM) using live industry metrics, growth CAGR, and market drivers."
      inputs={[
        "Target industry sector and sub-category",
        "Geographic expansion region",
        "Target customer segment and pricing archetype",
      ]}
      plannedOutputs={[
        "Bottom-up and top-down TAM/SAM/SOM market sizing graphs",
        "5-year projected market CAGR growth rate analysis",
        "Key market tailwinds, regulatory trends, and macroeconomic risks",
        "Customer willingness-to-pay sensitivity estimates",
      ]}
      wide
      renderResult={(data, _sources) => {
        const tamVal = data.tam?.value || data.tam?.size || "Not available";
        const samVal = data.sam?.value || data.sam?.size || "Not available";
        const somVal = data.som?.value || data.som?.size || "Not available";
        const currency = data.tam?.unit || "INR";

        return (
          <div className="space-y-6">
            {data.research_status === "partial" && <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950"><strong>Evidence unavailable:</strong> {data.research_message}</div>}
            <div className="bg-brand-50/50 p-5 rounded-xl border border-brand-100">
              <h3 className="font-bold text-brand-900 text-sm mb-1 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-brand-600" />
                Executive Market Opportunity Overview
              </h3>
              <p className="text-slate-700 leading-relaxed text-xs">{data.market_overview}</p>
            </div>

            {/* Sizing Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">TAM (Total Addressable)</span>
                <p className="text-2xl font-bold text-slate-900 mt-1">{tamVal}</p>
                <p className="text-sm text-slate-500 mt-1">{data.tam?.methodology || data.tam?.description || "No sourced estimate provided"}</p>
              </div>
              <div className="p-4 rounded-xl border border-brand-200 bg-brand-50/30">
                <span className="text-[11px] font-bold text-brand-600 uppercase tracking-wider">SAM (Serviceable)</span>
                <p className="text-2xl font-bold text-brand-700 mt-1">{samVal}</p>
                <p className="text-sm text-slate-500 mt-1">{data.sam?.methodology || data.sam?.description || "No sourced estimate provided"}</p>
              </div>
              <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/30">
                <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">SOM (Obtainable)</span>
                <p className="text-2xl font-bold text-emerald-700 mt-1">{somVal}</p>
                <p className="text-sm text-slate-500 mt-1">{data.som?.methodology || data.som?.description || "No sourced estimate provided"}</p>
              </div>

            </div>

            <MarketProjection tam={data.tam} currency={currency} />

            {/* Segments */}
            {data.target_segments && data.target_segments.length > 0 && (
              <div>
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-2.5">
                  Target Customer Archetypes
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {data.target_segments.map((seg: any, i: number) => (
                    <div key={i} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-900 text-sm">{seg.segment_name || seg.name || `Segment ${i+1}`}</span>
                      <p className="text-sm text-slate-600 mt-1">{seg.description || seg.characteristics || seg.need || "No segment detail supplied"}</p>
                      {seg.size && <p className="mt-1 text-sm text-slate-500">Estimated segment size: {seg.size}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Trends */}
            {data.market_trends && data.market_trends.length > 0 && (
              <div>
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-2.5">
                  Macro Tailwinds & Market Drivers
                </h4>
                <div className="space-y-2">
                  {data.market_trends.map((t: any, i: number) => (
                    <div key={i} className="p-3 bg-white rounded-lg border border-slate-200 flex items-start gap-2.5 text-xs text-slate-700">
                      <Check className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-slate-900">{t.trend_name || t.trend}:</strong> {t.impact || t.description}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      }}
    />
  );
}
