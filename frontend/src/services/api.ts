import {
  Project,
  ProjectCreateInput,
  ProjectUpdateInput,
  ProjectActivity,
  DashboardOverview,
  UserProfile,
  AnalysisRunData,
  AgentRunState,
  AnalysisStreamEvent,
} from "@/types";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === "production" ? "/api/v1" : "http://127.0.0.1:8000/api/v1");

class ApiService {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(typeof window !== "undefined" && localStorage.getItem("vp_access_token")
        ? { Authorization: `Bearer ${localStorage.getItem("vp_access_token")}` }
        : {}),
      ...options.headers,
    };

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (!response.ok) {
        let errorMessage = `HTTP Error ${response.status}: ${response.statusText}`;
        try {
          const errData = await response.json();
          if (errData && errData.detail) {
            errorMessage = typeof errData.detail === "string" 
              ? errData.detail 
              : JSON.stringify(errData.detail);
          }
        } catch {
          // Keep default errorMessage
        }
        throw new Error(errorMessage);
      }

      if (response.status === 204) {
        return null as unknown as T;
      }

      return await response.json();
    } catch (error: any) {
      if (error.name === "TypeError" && error.message.includes("fetch")) {
        throw new Error("Unable to connect to StartupPilot AI backend server. Please verify the backend URL in your frontend environment settings.");
      }
      throw error;
    }
  }

  // Health
  async getHealth(): Promise<{ status: string; service: string }> {
    return this.request<{ status: string; service: string }>("/health");
  }

  // Projects CRUD
  async getProjects(): Promise<Project[]> {
    return this.request<Project[]>("/projects");
  }

  async researchProject(projectId: string, query: string): Promise<any> {
    return this.request<any>("/documents/research", {
      method: "POST",
      body: JSON.stringify({ project_id: projectId, query }),
    });
  }

  async getResearchHistory(projectId: string): Promise<any[]> {
    return this.request<any[]>(`/documents/research/history/${projectId}`);
  }

  async getMonitoringMetrics(): Promise<any> {
    return this.request<any>("/monitoring/metrics");
  }

  async getProject(id: string): Promise<Project> {
    return this.request<Project>(`/projects/${id}`);
  }

  async createProject(data: ProjectCreateInput): Promise<Project> {
    return this.request<Project>("/projects", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateProject(id: string, data: ProjectUpdateInput): Promise<Project> {
    return this.request<Project>(`/projects/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteProject(id: string): Promise<void> {
    return this.request<void>(`/projects/${id}`, {
      method: "DELETE",
    });
  }

  async duplicateProject(id: string): Promise<Project> {
    return this.request<Project>(`/projects/${id}/duplicate`, {
      method: "POST",
    });
  }

  async getAnalysisPreview(id: string): Promise<any> {
    return this.request<any>(`/projects/${id}/analysis-preview`);
  }

  // Phase 2 Multi-Agent Analysis
  async startAnalysis(projectId: string, demo: boolean = false): Promise<{
    analysis_id: string;
    project_id: string;
    status: string;
    mode: "live" | "demo";
    message: string;
  }> {
    return this.request<{
      analysis_id: string;
      project_id: string;
      status: string;
      mode: "live" | "demo";
      message: string;
    }>(`/projects/${projectId}/analysis?demo=${demo}`, {
      method: "POST",
    });
  }

  async getLatestAnalysis(projectId: string): Promise<AnalysisRunData> {
    return this.request<AnalysisRunData>(`/projects/${projectId}/analysis/latest`);
  }

  async getAnalysisStatus(analysisId: string): Promise<AnalysisRunData> {
    return this.request<AnalysisRunData>(`/analysis/${analysisId}/status`);
  }

  async getAnalysisAgents(analysisId: string): Promise<Record<string, AgentRunState>> {
    return this.request<Record<string, AgentRunState>>(`/analysis/${analysisId}/agents`);
  }

  async getAnalysisResults(analysisId: string): Promise<AnalysisRunData> {
    return this.request<AnalysisRunData>(`/analysis/${analysisId}/results`);
  }

  async retryAgent(analysisId: string, agentName: string): Promise<{ message: string; analysis_id: string }> {
    return this.request<{ message: string; analysis_id: string }>(`/analysis/${analysisId}/retry/${agentName}`, {
      method: "POST",
    });
  }

  subscribeToAnalysisStream(
    analysisId: string,
    onEvent: (event: AnalysisStreamEvent) => void,
    onComplete?: () => void,
    onError?: (err: any) => void
  ): () => void {
    const url = `${API_BASE_URL}/analysis/${analysisId}/stream`;
    const eventSource = new EventSource(url);

    eventSource.onmessage = (e) => {
      try {
        if (!e.data || e.data.trim() === "") return;
        const parsed: AnalysisStreamEvent = JSON.parse(e.data);
        onEvent(parsed);
      } catch (err) {
        console.error("Error parsing SSE event data:", err);
      }
    };

    eventSource.addEventListener("complete", () => {
      if (onComplete) onComplete();
      eventSource.close();
    });

    eventSource.onerror = (err) => {
      if (onError) onError(err);
    };

    return () => {
      eventSource.close();
    };
  }

  // Dashboard
  async getDashboardOverview(): Promise<DashboardOverview> {
    return this.request<DashboardOverview>("/dashboard/overview");
  }

  async getDashboardActivity(limit: number = 15): Promise<{ activities: ProjectActivity[]; total: number }> {
    return this.request<{ activities: ProjectActivity[]; total: number }>(`/dashboard/activity?limit=${limit}`);
  }

  // Profile
  async getProfile(): Promise<UserProfile> {
    return this.request<UserProfile>("/profile");
  }

  async calculateFinances(projectId: string, assumptions: {
    product_price: number; expected_customers: number; conversion_rate: number;
    monthly_expenses: number; initial_investment: number; growth_rate: number;
    monthly_acquisition_spend?: number; variable_cost_per_customer?: number; customer_lifetime_months?: number;
  }): Promise<any> {
    return this.request<any>(`/intelligence/${projectId}/calculate-finances`, {
      method: "POST", body: JSON.stringify(assumptions),
    });
  }

  async saveArtifact(projectId: string, artifactType: string, data: Record<string, unknown>): Promise<any> {
    return this.request<any>(`/intelligence/${projectId}/artifact`, {
      method: "POST", body: JSON.stringify({ artifact_type: artifactType, data }),
    });
  }

  async getIntelligenceData(projectId: string): Promise<any> {
    return this.request<any>(`/intelligence/${projectId}/data`);
  }

  async updateProfile(data: { full_name?: string; email?: string }): Promise<UserProfile> {
    return this.request<UserProfile>("/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }
}

export const api = new ApiService();
