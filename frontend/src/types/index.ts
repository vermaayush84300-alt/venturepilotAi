export interface ProjectActivity {
  id: string;
  project_id: string;
  action: string;
  description: string;
  created_at: string;
}

export type StartupStage = "Idea" | "Research" | "MVP" | "Early Launch" | "Growth";
export type BusinessType = "B2B" | "B2C" | "B2B2C" | "SaaS" | "Marketplace" | "Other";
export type ProjectStatus = "Active" | "Draft" | "Completed" | "Archived";

export interface Project {
  id: string;
  user_id: string;
  startup_name: string;
  startup_idea: string;
  industry: string;
  target_audience: string;
  country: string;
  available_budget: number;
  currency: string;
  startup_stage: StartupStage;
  business_type: BusinessType;
  status: ProjectStatus;
  progress: number;
  created_at: string;
  updated_at: string;
  activities?: ProjectActivity[];
}

export interface ProjectCreateInput {
  startup_name: string;
  startup_idea: string;
  industry: string;
  target_audience: string;
  country: string;
  available_budget: number;
  currency: string;
  startup_stage: StartupStage;
  business_type: BusinessType;
}

export interface ProjectUpdateInput {
  startup_name?: string;
  startup_idea?: string;
  industry?: string;
  target_audience?: string;
  country?: string;
  available_budget?: number;
  currency?: string;
  startup_stage?: StartupStage;
  business_type?: BusinessType;
  status?: ProjectStatus;
  progress?: number;
}

export interface DashboardOverview {
  total_startups: number;
  active_projects: number;
  completed_projects: number;
  startup_ideas: number;
  stage_breakdown: Record<string, number>;
  industry_breakdown: Record<string, number>;
  recent_projects: Project[];
}

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  created_at: string;
}

/* Phase 2 Multi-Agent Architecture Types */
export type AgentType =
  | "market_research"
  | "competitor_analysis"
  | "business_model"
  | "financial_model"
  | "risk_assessment"
  | "customer_validation"
  | "pitch_deck"
  | "roadmap_execution";

export interface AgentStatus {
  agent_id: string;
  agent_name: string;
  agent_type: AgentType;
  status: "pending" | "running" | "completed" | "failed" | "cancelled";
  progress_percent: number;
  current_step?: string;
  started_at?: string;
  completed_at?: string;
  error_message?: string;
}

export interface AgentResult {
  agent_id: string;
  agent_type: AgentType;
  title: string;
  summary: string;
  key_insights: string[];
  data: Record<string, any>;
  recommendations: string[];
  confidence_score: number;
  generated_at: string;
}

export interface AnalysisJob {
  job_id: string;
  project_id: string;
  status: "pending" | "running" | "completed" | "failed" | "cancelled";
  created_at: string;
  started_at?: string;
  completed_at?: string;
  agents: AgentStatus[];
  results: Record<string, AgentResult>;
  phase: number;
}

export interface StartupAnalysisResponse {
  project_id: string;
  job_id?: string;
  is_ready_for_analysis: boolean;
  active_job?: AnalysisJob;
  preview_message: string;
  supported_agents: {
    id: string;
    name: string;
    role: string;
  }[];
}

export interface ResearchSourceItem {
  id: string;
  agent_name: string;
  title: string;
  url: string;
  description?: string;
  retrieved_at?: string;
}

export interface AnalysisRunData {
  analysis_id: string;
  project_id: string;
  status: "running" | "completed" | "partial" | "failed" | "none";
  mode: "live" | "demo";
  progress: number;
  started_at?: string;
  completed_at?: string;
  error_message?: string;
  results?: Record<string, any>;
  sources?: ResearchSourceItem[];
}

export interface AgentRunState {
  status: "waiting" | "running" | "completed" | "partial" | "failed";
  started_at?: string;
  completed_at?: string;
  has_output: boolean;
  error_message?: string;
}

export interface AnalysisStreamEvent {
  analysis_id: string;
  agent_name: string;
  status: "waiting" | "running" | "completed" | "partial" | "failed";
  progress: number;
  message: string;
  timestamp: string;
}
