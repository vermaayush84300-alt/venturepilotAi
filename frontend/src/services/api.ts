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

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8001/api/v1";

class ApiService {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = {
      "Content-Type": "application/json",
      Accept: "application/json",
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
        throw new Error("Unable to connect to VenturePilot AI backend server. Please verify backend is running on port 8001.");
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

  async updateProfile(data: { full_name?: string; email?: string }): Promise<UserProfile> {
    return this.request<UserProfile>("/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }
}

export const api = new ApiService();
