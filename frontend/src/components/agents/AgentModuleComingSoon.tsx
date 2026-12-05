"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import {
  Sparkles,
  Cpu,
  Layers,
  ArrowRight,
  CheckCircle2,
  Lock,
  Workflow,
  ArrowLeft,
  LucideIcon,
} from "lucide-react";

interface AgentModuleComingSoonProps {
  moduleTitle: string;
  agentName: string;
  tagline: string;
  icon: LucideIcon;
  overview: string;
  inputs: string[];
  plannedOutputs: string[];
  phase: number;
}

export function AgentModuleComingSoon({
  moduleTitle,
  agentName,
  tagline,
  icon: Icon,
  overview,
  inputs,
  plannedOutputs,
  phase = 2,
}: AgentModuleComingSoonProps) {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="max-w-4xl space-y-8 pb-16">
      {/* Top breadcrumb */}
      <div>
        <Link
          href="/dashboard"
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-800 transition mb-3"
        >
          <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
          Back to Overview
        </Link>
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center font-bold shadow-xs">
              <Icon className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                  {moduleTitle}
                </h1>
                <Badge variant="brand">Phase {phase} Integration</Badge>
              </div>
              <p className="text-xs text-brand-600 font-semibold">{agentName}</p>
            </div>
          </div>
          <Link href="/dashboard/startups">
            <Button variant="secondary" size="sm">
              My Startups
            </Button>
          </Link>
        </div>
      </div>

      {/* Main Coming Soon Banner Card */}
      <Card className="border-indigo-100 bg-gradient-to-br from-white via-indigo-50/20 to-indigo-50/50">
        <CardContent className="p-8 sm:p-10 space-y-6">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
              Agent Node Spec — Scheduled for Phase {phase}
            </span>
          </div>

          <div className="space-y-2 max-w-2xl">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              {tagline}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {overview}
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button size="md" onClick={() => setModalOpen(true)}>
              <Cpu className="w-4 h-4 mr-2" />
              View LangGraph Orchestration Spec
            </Button>
            <Link href="/dashboard/startups/new">
              <Button variant="secondary" size="md">
                Configure Startup Project First
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Input / Output Architecture Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Expected Inputs */}
        <Card>
          <CardContent className="p-6 space-y-4">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
              <Workflow className="w-4 h-4 text-brand-600" />
              <h3>Inputs Ingested by {agentName}</h3>
            </div>
            <p className="text-xs text-slate-500">
              Directly synthesized from your saved project records in SQLite.
            </p>
            <ul className="space-y-2.5 pt-2">
              {inputs.map((inp, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-xs text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-100"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-600 mt-1.5 shrink-0" />
                  <span>{inp}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Planned Intelligence Outputs */}
        <Card>
          <CardContent className="p-6 space-y-4">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
              <Sparkles className="w-4 h-4 text-brand-600" />
              <h3>Planned Multi-Agent Outputs</h3>
            </div>
            <p className="text-xs text-slate-500">
              Generated via the configured Gemini model and validated against structured response schemas.
            </p>
            <ul className="space-y-2.5 pt-2">
              {plannedOutputs.map((out, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-xs text-slate-700 bg-emerald-50/50 p-2.5 rounded-xl border border-emerald-100"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                  <span>{out}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Orchestration Spec Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`${agentName} Architecture`}
        description="Phase 2 LangGraph agent interface specification."
        maxWidth="lg"
      >
        <div className="space-y-4 text-xs">
          <div className="p-4 bg-slate-900 text-slate-100 rounded-xl font-mono text-[11px] overflow-x-auto space-y-1">
            <p className="text-emerald-400"># Phase 2 LangGraph Node Definition</p>
            <p className="text-indigo-300">class {agentName.replace(/\s+/g, "")}Node(BaseVentureAgent):</p>
            <p className="pl-4 text-slate-300">model = configured by GEMINI_MODEL</p>
            <p className="pl-4 text-slate-300">structured_output = {agentName.replace(/\s+/g, "")}OutputSchema</p>
            <p className="pl-4 text-slate-300">async def execute(self, state: VentureState):</p>
            <p className="pl-8 text-amber-300"># Ingest project parameters</p>
            <p className="pl-8 text-slate-300">return await self.analyze(state.project_data)</p>
          </div>

          <p className="text-slate-600 leading-relaxed">
            The frontend layout, state contracts, and backend REST endpoints are 100% prepared so that adding Gemini and LangGraph in Phase 2 will not require altering user projects or rebuilding the UI.
          </p>

          <div className="flex justify-end pt-2 border-t border-slate-100">
            <Button size="sm" onClick={() => setModalOpen(false)}>
              Close Spec
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
