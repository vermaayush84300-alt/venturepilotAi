"use client";

import React, { useMemo, useState } from "react";
import { AgentPageView } from "@/components/agents/AgentPageView";
import { DollarSign, Calculator, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { api } from "@/services/api";
import { Project } from "@/types";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type Assumptions = {
  product_price: string;
  expected_customers: string;
  conversion_rate: string;
  monthly_expenses: string;
  initial_investment: string;
  growth_rate: string;
  monthly_acquisition_spend: string;
  variable_cost_per_customer: string;
  customer_lifetime_months: string;
};

function FinancePlanner({ project }: { project?: Project }) {
  const { success, error } = useToast();
  const [assumptions, setAssumptions] = useState<Assumptions>({
    product_price: "", expected_customers: "", conversion_rate: "100",
    monthly_expenses: "", initial_investment: "", growth_rate: "",
    monthly_acquisition_spend: "0", variable_cost_per_customer: "0", customer_lifetime_months: "12",
  });
  const [result, setResult] = useState<any>(null);
  const [busy, setBusy] = useState(false);

  React.useEffect(() => {
    if (!project) return;
    let active = true;
    setAssumptions({
      product_price: "", expected_customers: "", conversion_rate: "100",
      monthly_expenses: "", initial_investment: String(project.available_budget || ""), growth_rate: "",
      monthly_acquisition_spend: "0", variable_cost_per_customer: "0", customer_lifetime_months: "12",
    });
    setResult(null);
    api.getIntelligenceData(project.id).then((payload) => {
      if (!active) return;
      const saved = payload.saved_artifacts?.financial_plan;
      if (saved?.assumptions) {
        setAssumptions((current) => ({ ...current, ...Object.fromEntries(
          Object.entries(saved.assumptions).map(([key, value]) => [key, String(value)])
        ) }));
      }
      if (saved?.result) setResult(saved.result);
    }).catch(() => undefined);
    return () => { active = false; };
  }, [project]);

  const setField = (key: keyof Assumptions, value: string) =>
    setAssumptions((current) => ({ ...current, [key]: value }));

  const money = useMemo(() => new Intl.NumberFormat(undefined, {
    style: "currency", currency: project?.currency || "INR", maximumFractionDigits: 0,
  }), [project?.currency]);

  const calculate = async () => {
    if (!project) return;
    if (Object.values(assumptions).some((value) => !value.trim()) ||
        Number(assumptions.product_price) <= 0 || Number(assumptions.monthly_expenses) < 0 ||
        Number(assumptions.initial_investment) < 0 || Number(assumptions.expected_customers) < 0 ||
        Number(assumptions.conversion_rate) < 0 || Number(assumptions.conversion_rate) > 100 ||
        Number(assumptions.growth_rate) < 0) {
      error("Enter valid values for each assumption. Conversion rate must be between 0 and 100%.");
      return;
    }
    setBusy(true);
    try {
      const calculated = await api.calculateFinances(project.id, {
        product_price: Number(assumptions.product_price),
        expected_customers: Number(assumptions.expected_customers),
        conversion_rate: Number(assumptions.conversion_rate),
        monthly_expenses: Number(assumptions.monthly_expenses),
        initial_investment: Number(assumptions.initial_investment),
        growth_rate: Number(assumptions.growth_rate),
        monthly_acquisition_spend: Number(assumptions.monthly_acquisition_spend),
        variable_cost_per_customer: Number(assumptions.variable_cost_per_customer),
        customer_lifetime_months: Number(assumptions.customer_lifetime_months),
      });
      setResult(calculated);
      await api.saveArtifact(project.id, "financial_plan", {
        currency: project.currency, assumptions: Object.fromEntries(
          Object.entries(assumptions).map(([key, value]) => [key, Number(value)])
        ), result: calculated,
      });
      success("Financial model calculated and saved.");
    } catch (err: any) {
      error(err.message || "Could not calculate the financial model.");
    } finally {
      setBusy(false);
    }
  };

  const fields: { key: keyof Assumptions; label: string; hint: string; min?: string; max?: string; step?: string }[] = [
    { key: "product_price", label: `Price per customer per month (${project?.currency || "INR"})`, hint: "Monthly recurring price used in this forecast", min: "0", step: "0.01" },
    { key: "expected_customers", label: "Potential customers reached monthly", hint: "People or accounts reached each month before applying conversion", min: "0", step: "1" },
    { key: "conversion_rate", label: "Conversion rate (%)", hint: "Share of potential customers expected to pay", min: "0", max: "100", step: "0.1" },
    { key: "monthly_expenses", label: `Monthly operating costs (${project?.currency || "INR"})`, hint: "Your expected monthly costs", min: "0", step: "0.01" },
    { key: "initial_investment", label: `Starting capital (${project?.currency || "INR"})`, hint: "Defaults to this startup's available budget", min: "0", step: "0.01" },
    { key: "growth_rate", label: "Monthly revenue growth (%)", hint: "Planning assumption; edit to model another scenario", min: "0", step: "0.1" },
    { key: "monthly_acquisition_spend", label: `Monthly sales & marketing spend (${project?.currency || "INR"})`, hint: "Used to estimate acquisition cost from monthly new customers", min: "0", step: "0.01" },
    { key: "variable_cost_per_customer", label: `Variable cost per customer per month (${project?.currency || "INR"})`, hint: "Used in contribution margin and monthly operating costs", min: "0", step: "0.01" },
    { key: "customer_lifetime_months", label: "Expected customer lifetime (months)", hint: "Founder-provided planning assumption for LTV", min: "1", max: "120", step: "1" },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-slate-50 p-5">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-900"><Calculator className="h-5 w-5 text-brand-600" /> Your planning assumptions</h3>
        <p className="mt-2 text-sm text-slate-600">Enter your own estimates. The projection is calculated from these inputs and does not treat them as verified business results.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {fields.map(({ key, label, hint, ...attrs }) => (
            <label key={key} className="space-y-1.5">
              <span className="text-sm font-semibold text-slate-800">{label}</span>
              <input type="number" inputMode="decimal" {...attrs} value={assumptions[key]} onChange={(event) => setField(key, event.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200" />
              <span className="block text-sm text-slate-500">{hint}</span>
            </label>
          ))}
        </div>
        <Button className="mt-5" onClick={calculate} disabled={!project || busy}>
          <Calculator className="mr-2 h-4 w-4" />{busy ? "Calculating…" : "Calculate and save model"}
        </Button>
      </section>

      {result && <section className="space-y-5">
        <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-sm text-indigo-950">
          <strong>Planning note:</strong> {result.breakeven_months < 0
            ? "Monthly revenue does not reach monthly operating costs within this 12-month forecast. Review your assumptions or extend the forecast."
            : `Monthly revenue first covers operating costs in month ${result.breakeven_months}. This is operating break-even, not recovery of the starting capital.`}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Metric label="Monthly revenue" value={money.format(result.monthly_revenue)} />
          <Metric label="12-month forecast revenue" value={money.format(result.annual_revenue)} />
          <Metric label="Operating break-even" value={result.breakeven_months < 0 ? "Not reached" : `Month ${result.breakeven_months}`} />
          <Metric label="Starting-capital payback" value={result.payback_months < 0 ? "Not within 12 months" : `Month ${result.payback_months}`} />
          <Metric label="Customer acquisition cost" value={result.customer_acquisition_cost == null ? "Add acquisition spend" : money.format(result.customer_acquisition_cost)} />
          <Metric label="Customer lifetime value" value={money.format(result.customer_lifetime_value)} />
          <Metric label="LTV / CAC" value={result.ltv_to_cac_ratio == null ? "Not available" : `${result.ltv_to_cac_ratio}×`} />
          <Metric label="Gross margin" value={`${result.gross_margin_percent}%`} />
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-900"><BarChart3 className="h-5 w-5 text-brand-600" /> 12-month revenue and cost projection</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={result.twelve_month_forecast} margin={{ left: 8, right: 12, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis tickFormatter={(value) => new Intl.NumberFormat(undefined, { notation: "compact" }).format(value)} />
                <Tooltip formatter={(value) => money.format(Number(value))} />
                <Bar dataKey="revenue" name="Revenue" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expenses" name="Costs" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-sm text-slate-500">Illustrative forecast from your inputs. Monthly expenses are held flat; tax, financing costs, and seasonality are excluded.</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="mb-3 text-lg font-semibold text-slate-900">Scenario comparison</h3>
          <p className="mb-3 text-sm text-slate-500">{result.scenario_basis}</p>
          <div className="grid gap-3 md:grid-cols-3">
            {Object.entries(result.scenarios || {}).map(([name, scenario]: [string, any]) => (
              <div key={name} className="rounded-lg bg-slate-50 p-4">
                <h4 className="text-base font-semibold capitalize text-slate-900">{name}</h4>
                <p className="mt-2 text-sm text-slate-600">Annual revenue</p><p className="text-lg font-bold">{money.format(scenario.annual_revenue)}</p>
                <p className="mt-2 text-sm text-slate-600">Annual profit estimate</p><p className="text-lg font-bold">{money.format(scenario.annual_profit)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl border border-slate-200 bg-white p-4"><p className="text-sm font-medium text-slate-600">{label}</p><p className="mt-2 text-2xl font-bold text-slate-900">{value}</p></div>;
}

export default function FinancialPlanningPage() {
  return <AgentPageView
    agentKey="financial_analysis"
    moduleTitle="Financial Planning Intelligence"
    agentName="Financial Intelligence Agent"
    tagline="Build a startup-specific financial plan"
    icon={DollarSign}
    overview="Model revenue, monthly costs, cash runway, break-even, and scenarios using assumptions you control. The startup's budget and currency are prefilled where available."
    inputs={["Your price and reachable customer estimate", "Monthly operating cost and starting capital", "Monthly growth assumption"]}
    plannedOutputs={["Editable 12-month revenue and expense forecast", "Break-even estimate from the entered assumptions", "Conservative, base, and optimistic revenue scenarios"]}
    renderResult={(_data, _sources, project) => <FinancePlanner project={project} />}
  />;
}
