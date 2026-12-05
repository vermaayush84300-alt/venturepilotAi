"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/services/api";
import { ProjectCreateInput, StartupStage, BusinessType } from "@/types";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import { formatCurrency } from "@/lib/utils";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Sparkles,
  Rocket,
  Globe2,
  Wallet,
  Building,
  Target,
  FileText,
} from "lucide-react";

const INDUSTRIES = [
  { value: "AI/ML", label: "Artificial Intelligence & ML" },
  { value: "SaaS", label: "B2B / B2C SaaS" },
  { value: "FinTech", label: "FinTech & Payments" },
  { value: "Healthcare", label: "HealthTech & Bio" },
  { value: "E-commerce", label: "E-commerce & Retail" },
  { value: "Education", label: "EdTech & Learning" },
  { value: "Logistics", label: "Logistics & Supply Chain" },
  { value: "Agriculture", label: "AgriTech & Food" },
  { value: "Environment", label: "CleanTech & Sustainability" },
  { value: "Other", label: "Other Industry" },
];

const BUSINESS_TYPES = [
  { value: "B2B", label: "B2B (Business to Business)" },
  { value: "B2C", label: "B2C (Business to Consumer)" },
  { value: "B2B2C", label: "B2B2C (Hybrid)" },
  { value: "SaaS", label: "SaaS (Software as a Service)" },
  { value: "Marketplace", label: "Two-Sided Marketplace" },
  { value: "Other", label: "Other Model" },
];

const STAGES = [
  { value: "Idea", label: "Idea — Concept stage, no code yet" },
  { value: "Research", label: "Research — Market & customer validation" },
  { value: "MVP", label: "MVP — Minimum viable prototype in progress" },
  { value: "Early Launch", label: "Early Launch — Beta users onboarded" },
  { value: "Growth", label: "Growth — Revenue & product scaling" },
];

const CURRENCIES = [
  { value: "USD", label: "USD ($) - US Dollar" },
  { value: "EUR", label: "EUR (€) - Euro" },
  { value: "GBP", label: "GBP (£) - British Pound" },
  { value: "INR", label: "INR (₹) - Indian Rupee" },
  { value: "CAD", label: "CAD ($) - Canadian Dollar" },
  { value: "AUD", label: "AUD ($) - Australian Dollar" },
];

export default function CreateStartupWizard() {
  const router = useRouter();
  const { success, error: toastError } = useToast();

  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState<ProjectCreateInput>({
    startup_name: "",
    startup_idea: "",
    industry: "AI/ML",
    target_audience: "",
    country: "India",
    business_type: "B2B" as BusinessType,
    available_budget: 10000,
    currency: "INR",
    startup_stage: "Idea" as StartupStage,
  });

  useEffect(() => {
    const preferredCurrency = localStorage.getItem("vp_currency");
    if (preferredCurrency && CURRENCIES.some((currency) => currency.value === preferredCurrency)) {
      setFormData((current) => ({ ...current, currency: preferredCurrency }));
    }
  }, []);

  // Validation Errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateStep = (step: number): boolean => {
    const errs: Record<string, string> = {};

    if (step === 1) {
      if (!formData.startup_name.trim() || formData.startup_name.trim().length < 2) {
        errs.startup_name = "Startup name must be at least 2 characters.";
      }
      if (!formData.startup_idea.trim() || formData.startup_idea.trim().length < 10) {
        errs.startup_idea = "Please provide a clear idea description (min 10 characters).";
      }
      if (!formData.industry) {
        errs.industry = "Please select an industry.";
      }
    } else if (step === 2) {
      if (!formData.target_audience.trim()) {
        errs.target_audience = "Target audience or customer persona is required.";
      }
      if (!formData.country.trim()) {
        errs.country = "Target country or geographic region is required.";
      }
      if (!formData.business_type) {
        errs.business_type = "Please select a business type.";
      }
    } else if (step === 3) {
      if (formData.available_budget < 0) {
        errs.available_budget = "Budget cannot be negative.";
      }
      if (!formData.currency) {
        errs.currency = "Please select a currency.";
      }
      if (!formData.startup_stage) {
        errs.startup_stage = "Please select your current startup stage.";
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 4));
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) {
      toastError("Please fix validation errors before saving.");
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await api.createProject({
        ...formData,
        available_budget: Number(formData.available_budget) || 0,
      });
      success(`Startup "${created.startup_name}" created successfully!`);
      router.push(`/dashboard/startups/${created.id}`);
    } catch (err: any) {
      toastError(err.message || "Failed to create startup");
      setIsSubmitting(false);
    }
  };

  const steps = [
    { num: 1, title: "Basic Information", desc: "Name & core vision" },
    { num: 2, title: "Target Market", desc: "Audience & geography" },
    { num: 3, title: "Resources & Stage", desc: "Capital & status" },
    { num: 4, title: "Review & Initialize", desc: "Final confirmation" },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-8 pb-16">
      {/* Back button and title */}
      <div>
        <Link
          href="/dashboard/startups"
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-800 transition mb-3"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
          Back to Startups
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center font-bold">
            <Rocket className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Create New Startup
            </h1>
            <p className="text-xs text-slate-500">
              Configure your venture parameters to prepare for Phase 2 multi-agent AI execution.
            </p>
          </div>
        </div>
      </div>

      {/* Step Progress Indicator */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-subtle">
        <div className="grid grid-cols-4 gap-2">
          {steps.map((s) => {
            const isCompleted = currentStep > s.num;
            const isCurrent = currentStep === s.num;

            return (
              <div
                key={s.num}
                className={`flex flex-col border-t-2 pt-2 transition-colors ${
                  isCompleted
                    ? "border-brand-600"
                    : isCurrent
                    ? "border-brand-600"
                    : "border-slate-200"
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                      isCompleted
                        ? "bg-brand-600 text-white"
                        : isCurrent
                        ? "bg-brand-50 text-brand-700 ring-2 ring-brand-600"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    {isCompleted ? <Check className="w-3 h-3" /> : s.num}
                  </span>
                  <span
                    className={`text-xs font-semibold truncate ${
                      isCurrent ? "text-slate-900" : "text-slate-500"
                    }`}
                  >
                    {s.title}
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 hidden sm:block mt-0.5 pl-6 truncate">
                  {s.desc}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Step Form Cards */}
      <Card>
        <CardContent className="p-6 sm:p-8">
          {/* STEP 1: Basic Information */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold text-slate-900">
                  Step 1: Basic Information
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Tell us the name and core premise of your startup venture.
                </p>
              </div>

              <div className="space-y-4">
                <Input
                  label="Startup Name *"
                  placeholder="e.g. NexaFlow AI, BioHarvest, CleanDrive"
                  value={formData.startup_name}
                  onChange={(e) =>
                    setFormData({ ...formData, startup_name: e.target.value })
                  }
                  error={errors.startup_name}
                  helperText="The public brand or working project title."
                />

                <Textarea
                  label="Describe Your Startup Idea *"
                  placeholder="Explain what problem your startup solves, the proposed solution, and your unique approach..."
                  rows={4}
                  value={formData.startup_idea}
                  onChange={(e) =>
                    setFormData({ ...formData, startup_idea: e.target.value })
                  }
                  error={errors.startup_idea}
                  helperText="Provide at least a short paragraph for the multi-agent intelligence system."
                />

                {/* AI Idea Enhancer Button */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-indigo-50/70 border border-indigo-100">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-600" />
                    <span className="text-xs font-semibold text-indigo-900">
                      Need help sharpening your idea?
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!formData.startup_name) {
                        setFormData({
                          ...formData,
                          startup_name: "HealthSync AI",
                          startup_idea: "AI-powered real-time clinical notes & automated appointment dispatch for independent medical practices, eliminating 4 hours of daily physician charting.",
                          industry: "Healthcare",
                          target_audience: "Independent medical practitioners and regional outpatient clinics",
                        });
                      } else {
                        setFormData({
                          ...formData,
                          startup_idea: formData.startup_idea + " Focus on reducing administrative overhead, automating workflows with proprietary ML models, and delivering measurable ROI within 60 days.",
                        });
                      }
                    }}
                    className="text-xs font-bold text-indigo-600 hover:text-indigo-700 bg-white px-3 py-1.5 rounded-lg border border-indigo-200 shadow-xs hover:bg-indigo-50 transition"
                  >
                    ✨ Enhance with AI Suggestions
                  </button>
                </div>

                <Select
                  label="Industry Sector *"
                  options={INDUSTRIES}
                  value={formData.industry}
                  onChange={(e) =>
                    setFormData({ ...formData, industry: e.target.value })
                  }
                  error={errors.industry}
                />
              </div>
            </div>
          )}

          {/* STEP 2: Target Market */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold text-slate-900">
                  Step 2: Target Market & Model
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Define your customer profile, geographic focus, and go-to-market structure.
                </p>
              </div>

              <div className="space-y-4">
                <Input
                  label="Target Audience / Ideal Customer Profile *"
                  placeholder="e.g. Early-stage tech founders, SMB retail merchants, Hospital administrators"
                  value={formData.target_audience}
                  onChange={(e) =>
                    setFormData({ ...formData, target_audience: e.target.value })
                  }
                  error={errors.target_audience}
                  helperText="Who is the primary buyer or user of your product?"
                />

                <Input
                  label="Primary Country / Region *"
                  placeholder="e.g. North America, Global, European Union, India, Southeast Asia"
                  value={formData.country}
                  onChange={(e) =>
                    setFormData({ ...formData, country: e.target.value })
                  }
                  error={errors.country}
                  helperText="The geographic focus for regulatory and TAM/SAM market research."
                />

                <Select
                  label="Business Model / Commercial Type *"
                  options={BUSINESS_TYPES}
                  value={formData.business_type}
                  onChange={(e: any) =>
                    setFormData({ ...formData, business_type: e.target.value })
                  }
                  error={errors.business_type}
                />
              </div>
            </div>
          )}

          {/* STEP 3: Startup Resources & Stage */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold text-slate-900">
                  Step 3: Resources & Stage
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Establish available capital constraints and your venture's current development maturity.
                </p>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <Input
                      label="Available Initial Budget *"
                      type="number"
                      min={0}
                      value={formData.available_budget}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          available_budget: parseFloat(e.target.value) || 0,
                        })
                      }
                      error={errors.available_budget}
                      helperText="Initial seed / self-funded capital for runway calculation."
                    />
                  </div>
                  <div>
                    <Select
                      label="Currency"
                      options={CURRENCIES}
                      value={formData.currency}
                      onChange={(e) =>
                        setFormData({ ...formData, currency: e.target.value })
                      }
                      error={errors.currency}
                    />
                  </div>
                </div>

                <Select
                  label="Current Startup Stage *"
                  options={STAGES}
                  value={formData.startup_stage}
                  onChange={(e: any) =>
                    setFormData({ ...formData, startup_stage: e.target.value })
                  }
                  error={errors.startup_stage}
                />
              </div>
            </div>
          )}

          {/* STEP 4: Review Screen */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-lg font-bold text-slate-900">
                  Step 4: Final Review
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Review your startup configuration before saving to SQLite and generating the intelligence dashboard.
                </p>
              </div>

              <div className="space-y-4">
                <div className="bg-slate-50 p-5 rounded-xl border border-slate-200/80 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-200/60 pb-3">
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                        Startup Name
                      </span>
                      <h3 className="text-lg font-bold text-slate-900">
                        {formData.startup_name}
                      </h3>
                    </div>
                    <div className="flex gap-2">
                      <Badge variant="brand">{formData.industry}</Badge>
                      <Badge variant="slate">{formData.startup_stage}</Badge>
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                      Idea & Vision
                    </span>
                    <p className="text-xs text-slate-700 mt-0.5 leading-relaxed">
                      {formData.startup_idea}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-slate-200/60 text-xs">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">
                        Target Market
                      </span>
                      <strong className="text-slate-800">{formData.target_audience}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">
                        Geography
                      </span>
                      <strong className="text-slate-800">{formData.country}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">
                        Business Model
                      </span>
                      <strong className="text-slate-800">{formData.business_type}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">
                        Budget
                      </span>
                      <strong className="text-slate-800">
                        {formatCurrency(formData.available_budget, formData.currency)}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* AI Notice */}
                <div className="p-4 bg-indigo-50/60 border border-indigo-100 rounded-xl flex items-start gap-3">
                  <Sparkles className="w-5 h-5 text-brand-600 shrink-0 mt-0.5" />
                  <div className="text-xs text-indigo-950">
                    <p className="font-semibold">Ready for Phase 2 AI Multi-Agent Pipeline</p>
                    <p className="text-indigo-700/90 mt-0.5">
                      Upon saving, this record is stored in your SQLite database. You can inspect the startup details and preview how Market Research, Competitor Analysis, and Financial Modeling agents will execute.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-8 border-t border-slate-100 mt-8">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={handleBack}
              disabled={currentStep === 1}
            >
              <ArrowLeft className="w-4 h-4 mr-1.5" />
              Back
            </Button>

            {currentStep < 4 ? (
              <Button type="button" size="md" onClick={handleNext}>
                Continue
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            ) : (
              <Button
                type="button"
                size="md"
                isLoading={isSubmitting}
                onClick={handleSubmit}
              >
                <CheckCircle2 className="w-4 h-4 mr-1.5" />
                Save Startup
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
