"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent } from "@/components/ui/Card";
import {
  Rocket,
  ArrowRight,
  Sparkles,
  TrendingUp,
  Users2,
  PieChart,
  DollarSign,
  ShieldAlert,
  CheckCircle,
  Presentation,
  Milestone,
  Check,
  ChevronRight,
  Shield,
  Zap,
  BarChart3,
  Cpu,
  Layers,
  Globe,
  Clock,
  ExternalLink,
} from "lucide-react";

export default function LandingPage() {
  const agents = [
    {
      id: "market_research",
      name: "Market Researcher",
      role: "TAM / SAM / SOM Analysis",
      description: "Calculates addressable market size, industry CAGR, macroeconomic drivers, and target segments.",
      icon: TrendingUp,
      badge: "Market Intel",
    },
    {
      id: "competitor_analysis",
      name: "Competitor Analyst",
      role: "Moat & Landscape Mapping",
      description: "Dissects direct & indirect competitors, pricing matrices, feature gaps, and defensibility.",
      icon: Users2,
      badge: "Strategy",
    },
    {
      id: "business_model",
      name: "Business Strategist",
      role: "Monetization & Unit Economics",
      description: "Architects pricing tiers, LTV:CAC ratios, sales funnels, and viral customer acquisition loops.",
      icon: PieChart,
      badge: "Commercial",
    },
    {
      id: "financial_model",
      name: "Financial Modeler",
      role: "3-Year Pro-Forma & Runway",
      description: "Models 36-month P&L statements, burn rates, break-even customer counts, and capital asks.",
      icon: DollarSign,
      badge: "Finance",
    },
    {
      id: "risk_assessment",
      name: "Risk Assessor",
      role: "Pre-Mortem & Compliance",
      description: "Uncovers regulatory vulnerabilities, technical friction points, and risk contingency plans.",
      icon: ShieldAlert,
      badge: "Safeguards",
    },
    {
      id: "customer_validation",
      name: "Customer Validator",
      role: "Simulated ICP Interviews",
      description: "Simulates ideal customer persona reactions, willingness to pay, and discovery questions.",
      icon: CheckCircle,
      badge: "Validation",
    },
    {
      id: "pitch_deck",
      name: "Pitch Deck Architect",
      role: "10-Slide Investor Storyline",
      description: "Transforms strategic outputs into a venture-grade pitch narrative following top tier VC standards.",
      icon: Presentation,
      badge: "Fundraising",
    },
    {
      id: "roadmap_execution",
      name: "Roadmap Planner",
      role: "90-Day Sprint Backlog",
      description: "Translates high-level business vision into actionable 2-week engineering & GTM sprint milestones.",
      icon: Milestone,
      badge: "Execution",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans selection:bg-brand-100 selection:text-brand-900">
      {/* Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-700 to-brand-500 flex items-center justify-center text-white shadow-sm shadow-brand-500/20">
              <Rocket className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-slate-900 tracking-tight text-lg">
                Venture<span className="text-brand-600">Pilot</span>
              </span>
              <span className="ml-1.5 text-[10px] font-semibold uppercase tracking-wider bg-brand-50 text-brand-700 px-1.5 py-0.5 rounded border border-brand-200/60">
                AI
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-brand-600 transition">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-brand-600 transition">
              How It Works
            </a>
            <a href="#agents" className="hover:text-brand-600 transition">
              AI Agents
            </a>
            <a href="#why-us" className="hover:text-brand-600 transition">
              Why VenturePilot
            </a>
          </nav>

          {/* Nav Actions */}
          <div className="flex items-center gap-3">
            <Link href="/signin">
              <Button variant="ghost" size="sm" className="hidden sm:inline-flex">
                Sign In
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="sm" className="shadow-xs font-medium">
                Get Started
                <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="relative pt-12 pb-20 sm:pt-20 sm:pb-28 overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-brand-100/40 via-indigo-50/20 to-transparent pointer-events-none -z-10" />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 border border-brand-200/70 text-brand-700 text-xs font-semibold shadow-xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Autonomous Startup Intelligence & Execution</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
            Turn Your Startup Idea Into a{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-blue-600">
              Real Business Plan.
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-600 leading-relaxed">
            Your AI-powered startup team researches markets, analyzes competitors, builds financial models and transforms your idea into an actionable startup blueprint.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
            <Link href="/dashboard/startups/new" className="w-full sm:w-auto">
              <Button size="lg" className="w-full shadow-sm text-sm sm:text-base px-6">
                <Rocket className="w-4 h-4 mr-2" />
                Start Building Free
              </Button>
            </Link>
            <Link href="/dashboard" className="w-full sm:w-auto">
              <Button variant="secondary" size="lg" className="w-full text-sm sm:text-base px-6">
                Explore Platform
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>

          <div className="pt-3 flex items-center justify-center gap-6 text-xs text-slate-500 font-medium">
            <span className="flex items-center gap-1.5">
              <Check className="w-4 h-4 text-emerald-600" />
              No Credit Card Required
            </span>
            <span className="flex items-center gap-1.5">
              <Check className="w-4 h-4 text-emerald-600" />
              SQLite Persistent Storage
            </span>
            <span className="flex items-center gap-1.5 hidden sm:flex">
              <Check className="w-4 h-4 text-emerald-600" />
              8 Specialized Agents
            </span>
          </div>
        </div>

        {/* POLISHED INTERACTIVE DASHBOARD PREVIEW */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 sm:mt-16">
          <div className="rounded-2xl border border-slate-200/90 bg-white shadow-elevated overflow-hidden">
            {/* Mock browser header */}
            <div className="bg-slate-50/90 border-b border-slate-200/80 px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-400" />
                <div className="w-3 h-3 rounded-full bg-amber-400" />
                <div className="w-3 h-3 rounded-full bg-emerald-400" />
                <span className="ml-2 text-xs font-mono text-slate-500 bg-white px-3 py-0.5 rounded-md border border-slate-200">
                  venturepilot.ai/dashboard/overview
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="brand" size="sm">
                  Active Demo State
                </Badge>
              </div>
            </div>

            {/* Dashboard UI components */}
            <div className="p-6 sm:p-8 bg-[#F8FAFC] space-y-6">
              {/* Quick metrics row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-subtle">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    Total Startups
                  </span>
                  <p className="text-2xl font-bold text-slate-900 mt-1">4 Projects</p>
                  <span className="text-[10px] text-emerald-600 font-medium">● 3 Active Pipelines</span>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-subtle">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    Market Sizing (TAM)
                  </span>
                  <p className="text-2xl font-bold text-slate-900 mt-1">$14.2B</p>
                  <span className="text-[10px] text-slate-500">18.4% Projected CAGR</span>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-subtle">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    Target Runway
                  </span>
                  <p className="text-2xl font-bold text-slate-900 mt-1">18 Months</p>
                  <span className="text-[10px] text-brand-600 font-medium">Breakeven at Month 14</span>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-subtle">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    Execution Readiness
                  </span>
                  <p className="text-2xl font-bold text-slate-900 mt-1">87%</p>
                  <span className="text-[10px] text-emerald-600 font-medium">8/8 Agents Architected</span>
                </div>
              </div>

              {/* Sample Project Showcase Inside UI Preview */}
              <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-subtle flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-slate-900 text-base">
                      NexaFlow AI — Autonomous Logistics API
                    </h3>
                    <Badge variant="brand">AI/ML</Badge>
                    <Badge variant="emerald">Seed Stage</Badge>
                  </div>
                  <p className="text-xs text-slate-600 max-w-xl">
                    Multi-modal freight routing intelligence optimizing empty-leg return routes for North American mid-size carriers.
                  </p>
                </div>
                <Link href="/dashboard/startups">
                  <Button size="sm" variant="secondary">
                    View Live Dashboard
                    <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </Button>
                </Link>
              </div>

              {/* Multi-Agent Execution Status Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { name: "Market Researcher", status: "Ready", time: "TAM $14.2B", icon: TrendingUp },
                  { name: "Competitor Analyst", status: "Ready", time: "4 Direct Moats", icon: Users2 },
                  { name: "Financial Modeler", status: "Ready", time: "18m Runway", icon: DollarSign },
                  { name: "Pitch Architect", status: "Ready", time: "10-Slide Deck", icon: Presentation },
                ].map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={idx}
                      className="p-3 bg-white rounded-xl border border-slate-200/70 flex items-center gap-3"
                    >
                      <div className="w-8 h-8 rounded-lg bg-indigo-50 text-brand-600 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-900 truncate">
                          {item.name}
                        </p>
                        <p className="text-[10px] text-slate-500">{item.time}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="py-20 bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <Badge variant="brand">Platform Capabilities</Badge>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Everything Needed to Go From Concept to Capital
            </h2>
            <p className="text-sm text-slate-500">
              Stop stitching together disconnected spreadsheets and generic chatbots. VenturePilot provides a unified startup intelligence operating system.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="p-7 space-y-3">
                <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                  <Cpu className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-slate-900">
                  Autonomous Multi-Agent Intelligence
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Eight specialized agents execute in coordinated parallel DAG workflows, sharing context without hallucinations or lost requirements.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-7 space-y-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-slate-900">
                  Data-Driven Financial Models
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Real formulas calculate 3-year pro-forma statements, monthly cash burn, customer acquisition cost benchmarks, and break-even timelines.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-7 space-y-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Presentation className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-slate-900">
                  Investor-Grade Pitch Narratives
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Generate slide-by-slide storylines aligned with top accelerator frameworks (Y Combinator, Techstars, Sequoia) ready for diligence.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section id="how-it-works" className="py-20 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <Badge variant="brand">Execution Methodology</Badge>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              How VenturePilot AI Works
            </h2>
            <p className="text-sm text-slate-500">
              A structured 3-step pipeline converting raw ideas into validated venture blueprints.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-7 rounded-2xl border border-slate-200/80 shadow-subtle relative space-y-4">
              <span className="w-8 h-8 rounded-full bg-brand-600 text-white font-bold text-sm flex items-center justify-center">
                1
              </span>
              <h3 className="text-lg font-bold text-slate-900">
                Define Venture Parameters
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Enter your startup concept, target audience, initial budget, and industry using our structured multi-step wizard with built-in validation.
              </p>
            </div>

            <div className="bg-white p-7 rounded-2xl border border-slate-200/80 shadow-subtle relative space-y-4">
              <span className="w-8 h-8 rounded-full bg-brand-600 text-white font-bold text-sm flex items-center justify-center">
                2
              </span>
              <h3 className="text-lg font-bold text-slate-900">
                Multi-Agent Intelligence Runs
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Specialized agents independently analyze your market, map competitors, stress-test pricing, and simulate prospective customer objections.
              </p>
            </div>

            <div className="bg-white p-7 rounded-2xl border border-slate-200/80 shadow-subtle relative space-y-4">
              <span className="w-8 h-8 rounded-full bg-brand-600 text-white font-bold text-sm flex items-center justify-center">
                3
              </span>
              <h3 className="text-lg font-bold text-slate-900">
                Execute With 90-Day Roadmap
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Receive an actionable 90-day execution sprint plan, investor pitch narrative, risk mitigations, and persistent SQLite tracking.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* EIGHT AI AGENTS SECTION */}
      <section id="agents" className="py-20 bg-white border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <Badge variant="brand">Autonomous Team</Badge>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Meet Your Eight Specialized AI Agents
            </h2>
            <p className="text-sm text-slate-500">
              Each agent is dedicated to one core domain of venture building.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {agents.map((agent) => {
              const Icon = agent.icon;
              return (
                <Card
                  key={agent.id}
                  className="hover:border-brand-300 transition-all hover:shadow-card flex flex-col justify-between"
                >
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <Badge variant="slate" size="sm">
                        {agent.badge}
                      </Badge>
                    </div>

                    <div>
                      <h3 className="font-bold text-sm text-slate-900">
                        {agent.name}
                      </h3>
                      <p className="text-[11px] font-semibold text-brand-600 mt-0.5">
                        {agent.role}
                      </p>
                    </div>

                    <p className="text-xs text-slate-500 leading-relaxed">
                      {agent.description}
                    </p>
                  </CardContent>

                  <div className="p-4 pt-0">
                    <Link href={`/dashboard/${agent.id.replace("_", "-")}`}>
                      <div className="w-full py-1.5 px-3 rounded-xl bg-slate-50 text-[11px] text-slate-600 font-medium hover:bg-brand-50 hover:text-brand-700 transition flex items-center justify-between">
                        <span>Agent Specs</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </div>
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* WHY VENTUREPILOT SECTION */}
      <section id="why-us" className="py-20 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <Badge variant="brand">The Unfair Advantage</Badge>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Why Founders Choose VenturePilot AI
            </h2>
            <p className="text-sm text-slate-500">
              Compare traditional startup preparation against multi-agent AI execution.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-subtle space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-600">
                Traditional Consultants
              </span>
              <p className="text-2xl font-bold text-slate-900">$25,000+</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Slow, manual agency decks with boilerplate templates and multi-week turnaround times.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-subtle space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
                DIY Spreadsheets & Chatbots
              </span>
              <p className="text-2xl font-bold text-slate-900">100+ Hours</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Fragmented notes, hallucinated chatbot answers, missing formulas, and disjointed pitch slides.
              </p>
            </div>

            <div className="bg-gradient-to-b from-brand-50/60 to-white p-6 rounded-2xl border border-brand-200 shadow-card space-y-3 relative overflow-hidden">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-700">
                VenturePilot AI
              </span>
              <p className="text-2xl font-bold text-brand-900">Minutes</p>
              <p className="text-xs text-slate-700 leading-relaxed">
                8 specialized agents collaborate in real-time, backed by local SQLite persistence and structured schemas.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA SECTION */}
      <section className="py-20 bg-white border-t border-slate-200/80">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 mx-auto flex items-center justify-center">
            <Rocket className="w-6 h-6" />
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Ready to Turn Your Startup Idea Into Execution?
          </h2>

          <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto leading-relaxed">
            Create your startup profile, inspect our multi-agent architecture, and prepare your venture for investor-ready intelligence.
          </p>

          <div className="pt-2">
            <Link href="/dashboard/startups/new">
              <Button size="lg" className="shadow-sm">
                <Rocket className="w-4 h-4 mr-2" />
                Launch Your First Startup Free
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-slate-900 text-slate-400 py-12 text-xs border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-brand-600 text-white flex items-center justify-center">
              <Rocket className="w-3.5 h-3.5" />
            </div>
            <span className="font-bold text-white text-sm">VenturePilot AI</span>
            <span className="text-slate-500">| From Startup Idea to Startup Execution</span>
          </div>

          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="hover:text-white transition">
              Dashboard
            </Link>
            <Link href="/dashboard/startups" className="hover:text-white transition">
              My Startups
            </Link>
            <Link href="/dashboard/workspace" className="hover:text-white transition">
              AI Workspace
            </Link>
            <Link href="/dashboard/settings" className="hover:text-white transition">
              Settings
            </Link>
          </div>

          <p className="text-slate-500">
            © {new Date().getFullYear()} VenturePilot AI. Phase 1 Prototype.
          </p>
        </div>
      </footer>
    </div>
  );
}
