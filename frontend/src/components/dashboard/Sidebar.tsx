"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  FolderKanban,
  Sparkles,
  TrendingUp,
  Users2,
  PieChart,
  DollarSign,
  ShieldAlert,
  CheckCircle,
  Presentation,
  Milestone,
  Settings,
  Rocket,
  ChevronRight,
  Workflow,
  Cpu,
  Camera,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

interface SidebarProps {
  onCloseMobile?: () => void;
}

export function Sidebar({ onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const { user } = useAuth();

  const navigationItems = [
    {
      group: "Core Workspace",
      items: [
        { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
        { name: "My Startups", href: "/dashboard/startups", icon: FolderKanban },
        { name: "AI Workspace", href: "/dashboard/workspace", icon: Sparkles, badge: "LIVE" },
        { name: "Doc & Camera Validator", href: "/dashboard/document-validator", icon: Camera },
      ],
    },
    {
      group: "Intelligence & Strategy",
      items: [
        { name: "Market Research", href: "/dashboard/market-research", icon: TrendingUp },
        { name: "Competitors", href: "/dashboard/competitors", icon: Users2 },
        { name: "Business Model", href: "/dashboard/business-model", icon: PieChart },
        { name: "Financial Planning", href: "/dashboard/financial-planning", icon: DollarSign },
        { name: "Risk Analysis", href: "/dashboard/risk-analysis", icon: ShieldAlert },
        { name: "Validation", href: "/dashboard/validation", icon: CheckCircle },
        { name: "Pitch Deck", href: "/dashboard/pitch-deck", icon: Presentation },
        { name: "Execution Roadmap", href: "/dashboard/execution-roadmap", icon: Milestone },
      ],
    },
    {
      group: "Configuration",
      items: [{ name: "Settings", href: "/dashboard/settings", icon: Settings }],
    },
  ];

  const getInitials = (name?: string) => {
    if (!name) return "VP";
    const parts = name.trim().split(" ");
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return parts[0].slice(0, 2).toUpperCase();
  };

  const userInitials = getInitials(user?.full_name);

  return (
    <aside className="w-64 h-full bg-white border-r border-slate-200/80 flex flex-col justify-between shrink-0 select-none">
      <div className="flex flex-col h-full overflow-hidden">
        {/* Brand header */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100">
          <Link
            href="/"
            onClick={onCloseMobile}
            className="flex items-center gap-2.5 group"
            title="Click to go to Landing Page"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-700 to-indigo-500 flex items-center justify-center text-white shadow-sm shadow-indigo-500/20 group-hover:scale-105 transition-transform">
              <Rocket className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-slate-900 tracking-tight text-base">
                  Venture<span className="text-indigo-600">Pilot</span>
                </span>
              </div>
              <p className="text-[10px] text-slate-500 font-medium">Idea to Execution</p>
            </div>
          </Link>
        </div>

        {/* Scrollable Navigation */}
        <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-6">
          {navigationItems.map((section, idx) => (
            <div key={idx} className="space-y-1">
              <h3 className="px-3 text-[11px] font-semibold tracking-wider uppercase text-slate-400">
                {section.group}
              </h3>
              <div className="mt-1 space-y-0.5">
                {section.items.map((item) => {
                  const isActive =
                    item.href === "/dashboard"
                      ? pathname === "/dashboard"
                      : pathname.startsWith(item.href);
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={onCloseMobile}
                      className={cn(
                        "flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium transition-colors group",
                        isActive
                          ? "bg-indigo-50 text-indigo-700 font-semibold shadow-xs"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      )}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon
                          className={cn(
                            "w-4 h-4 transition-colors",
                            isActive
                              ? "text-indigo-600"
                              : "text-slate-400 group-hover:text-slate-600"
                          )}
                        />
                        <span>{item.name}</span>
                      </div>
                      {item.badge === "LIVE" ? (
                        <span className="text-[9px] font-bold tracking-tight px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700 border border-indigo-200">
                          LIVE
                        </span>
                      ) : item.badge === "AI" ? (
                        <span className="text-[9px] font-medium tracking-tight px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 border border-slate-200/60">
                          AI
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Dynamic Authenticated Footer info card */}
        <div className="p-3.5 border-t border-slate-100 bg-slate-50/50">
          <div className="p-3 bg-white rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-500 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                {userInitials}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 truncate">
                  {user?.full_name || "Founder Account"}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  {user?.email || "founder@venturepilot.ai"}
                </p>
              </div>
            </div>
            <Link
              href="/dashboard/settings"
              className="text-slate-400 hover:text-slate-600 p-1 rounded-md hover:bg-slate-100 transition"
              title="Settings"
            >
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </aside>
  );
}
