"use client";

import React, { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Header } from "@/components/dashboard/Header";
import { ToastProvider } from "@/components/ui/Toast";
import { StartupAIChatbot } from "@/components/chat/StartupAIChatbot";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    const applyTheme = () => {
      const preference = localStorage.getItem("vp_theme") || "light";
      const systemDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
      document.documentElement.dataset.vpTheme = preference === "dark" || (preference === "system" && systemDark) ? "dark" : "light";
    };
    applyTheme();
    window.addEventListener("venturepilot:theme-change", applyTheme);
    const media = window.matchMedia?.("(prefers-color-scheme: dark)");
    media?.addEventListener?.("change", applyTheme);
    return () => {
      window.removeEventListener("venturepilot:theme-change", applyTheme);
      media?.removeEventListener?.("change", applyTheme);
    };
  }, []);

  return (
    <ToastProvider>
      <div className="flex h-screen bg-[#F8FAFC] text-slate-900 overflow-hidden font-sans">
        {/* Desktop Sidebar */}
        <div className={`relative hidden h-full shrink-0 transition-[width] duration-300 ease-in-out md:block ${sidebarCollapsed ? "w-12 border-r border-slate-200 bg-white" : "w-64"}`}>
          {!sidebarCollapsed ? (
            <Sidebar onToggleCollapse={() => setSidebarCollapsed(true)} />
          ) : (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(false)}
              className="absolute left-1.5 top-4 z-40 flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-md transition-colors hover:border-indigo-200 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              aria-label="Expand sidebar"
              title="Expand sidebar"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Mobile Sidebar Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            <div
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative z-10 w-64 h-full bg-white shadow-elevated">
              <Sidebar onCloseMobile={() => setMobileMenuOpen(false)} />
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col h-full overflow-hidden min-w-0 relative">
          <Header onOpenMobileMenu={() => setMobileMenuOpen(true)} />
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">{children}</div>
          </main>

          {/* Global Floating AI Startup Advisor Chatbot */}
          <StartupAIChatbot />
        </div>
      </div>
    </ToastProvider>
  );
}
