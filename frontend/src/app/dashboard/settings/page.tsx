"use client";

import React, { useEffect, useState } from "react";
import { api } from "@/services/api";
import { UserProfile } from "@/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import {
  User,
  Settings as SettingsIcon,
  Shield,
  Database,
  Cpu,
  Layers,
  Sparkles,
  Info,
  Check,
} from "lucide-react";

export default function SettingsPage() {
  const { success, error: toastError } = useToast();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [themePreference, setThemePreference] = useState("light");
  const [currencyPreference, setCurrencyPreference] = useState("USD");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await api.getProfile();
        setProfile(data);
        setFullName(data.full_name);
        setEmail(data.email);
      } catch (err: any) {
        // Fallback for offline demo
        setFullName("Alex Mercer");
        setEmail("founder@venturepilot.ai");
      }
    };
    fetchProfile();
  }, []);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const updated = await api.updateProfile({
        full_name: fullName,
        email: email,
      });
      setProfile(updated);
      success("Profile settings updated successfully");
    } catch (err: any) {
      toastError(err.message || "Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-8 pb-16">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Settings & Configuration
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage your founder profile, platform preferences, and prototype runtime architecture.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left col: Profile & Preferences */}
        <div className="md:col-span-2 space-y-6">
          {/* Profile Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <User className="w-4 h-4 text-brand-600" />
                Founder Profile
              </CardTitle>
              <CardDescription className="text-xs">
                Demo user identity stored in FastAPI backend.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleProfileSubmit} className="space-y-4">
                <Input
                  label="Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
                <Input
                  label="Email Address"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <div className="flex justify-end pt-2">
                  <Button type="submit" size="sm" isLoading={isSaving}>
                    Save Profile
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Platform Preferences */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <SettingsIcon className="w-4 h-4 text-brand-600" />
                Application Preferences
              </CardTitle>
              <CardDescription className="text-xs">
                Customizations for dashboard views and formatting.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <p className="text-xs font-semibold text-slate-800">
                    Theme Preference
                  </p>
                  <p className="text-[11px] text-slate-500">
                    VenturePilot AI is optimized for premium light SaaS mode.
                  </p>
                </div>
                <select
                  value={themePreference}
                  onChange={(e) => {
                    setThemePreference(e.target.value);
                    success("Theme set to Premium Light");
                  }}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-700"
                >
                  <option value="light">Premium Light (Active)</option>
                  <option value="system">System Default</option>
                </select>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-800">
                    Default Currency
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Currency symbol for new budget calculations.
                  </p>
                </div>
                <select
                  value={currencyPreference}
                  onChange={(e) => {
                    setCurrencyPreference(e.target.value);
                    success(`Default currency updated to ${e.target.value}`);
                  }}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-700"
                >
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="INR">INR (₹)</option>
                </select>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right col: About & Prototype Info */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Info className="w-4 h-4 text-brand-600" />
                About VenturePilot AI
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs text-slate-600">
              <p className="leading-relaxed">
                <strong>Tagline:</strong> "From Startup Idea to Startup Execution."
              </p>
              <p className="leading-relaxed">
                VenturePilot AI is an autonomous multi-agent platform designed to evaluate startup ideas, construct market models, stress-test business strategies, and guide founders through milestone execution.
              </p>
              <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                <Badge variant="brand" size="sm">
                  Phase 1 Prototype
                </Badge>
                <span className="text-[11px] text-slate-400">Hackathon Edition</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Database className="w-4 h-4 text-brand-600" />
                Runtime Architecture
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs text-slate-600">
              <div className="flex justify-between items-center py-1 border-b border-slate-100">
                <span className="text-slate-500">Frontend:</span>
                <strong className="text-slate-800">Next.js 14 App Router</strong>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-100">
                <span className="text-slate-500">Backend:</span>
                <strong className="text-slate-800">Python FastAPI</strong>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-100">
                <span className="text-slate-500">Database:</span>
                <strong className="text-slate-800">SQLite (venturepilot.db)</strong>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-100">
                <span className="text-slate-500">Validation:</span>
                <strong className="text-slate-800">Pydantic + Zod</strong>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-slate-500">Phase 2 Target:</span>
                <strong className="text-brand-600">Gemini 1.5 + LangGraph</strong>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
