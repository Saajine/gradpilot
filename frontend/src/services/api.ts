import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ==================== TYPES ====================

export interface ChatRequest {
  message: string;
  session_id?: string;
}

export interface ChatResponse {
  response: string;
  intent: string;
  session_id: string;
}

export interface LeetCodeStats {
  total_attempts: number;
  solved: number;
  by_difficulty: {
    Easy?: number;
    Medium?: number;
    Hard?: number;
    Unknown?: number;
  };
  recent_problems: Problem[];
}

export interface Problem {
  title: string;
  difficulty: string;
  status: string;
  notes: string;
  timestamp: string;
}

export interface LeetCodeSyncResponse {
  success: boolean;
  problems_synced: number;
  total_tracked: number;
  message: string;
}

// ==================== API METHODS ====================

export const chatAPI = {
  sendMessage: async (request: ChatRequest): Promise<ChatResponse> => {
    const response = await api.post<ChatResponse>('/api/v1/chat', request);
    return response.data;
  },
};

export const leetcodeAPI = {
  getStats: async (): Promise<LeetCodeStats> => {
    const response = await api.get<LeetCodeStats>('/api/v1/leetcode/stats');
    return response.data;
  },

  sync: async (): Promise<LeetCodeSyncResponse> => {
    const response = await api.post<LeetCodeSyncResponse>('/api/v1/leetcode/sync');
    return response.data;
  },

  getProblems: async (limit: number = 50): Promise<Problem[]> => {
    const response = await api.get<Problem[]>(`/api/v1/leetcode/problems?limit=${limit}`);
    return response.data;
  },

  getWeeklyStats: async (): Promise<any> => {
    const response = await api.get('/api/v1/leetcode/weekly');
    return response.data;
  },
};

export const applicationsAPI = {
  getApplications: async (): Promise<any> => {
    const response = await api.get('/api/v1/applications');
    return response.data;
  },

  createApplication: async (application: any): Promise<any> => {
    const response = await api.post('/api/v1/applications', application);
    return response.data;
  },

  getWeeklyStats: async (): Promise<any> => {
    const response = await api.get('/api/v1/applications/weekly');
    return response.data;
  },

  scanEmail: async (): Promise<any> => {
    const response = await api.post('/api/v1/applications/scan-email');
    return response.data;
  },
};

export const analyticsAPI = {
  getWeeklyAnalytics: async (): Promise<any> => {
    const response = await api.get('/api/v1/analytics/weekly');
    return response.data;
  },
};

export const tasksAPI = {
  getTasks: async (): Promise<any> => {
    const response = await api.get('/api/v1/tasks');
    return response.data.tasks || [];
  },

  generateDailyPlan: async (): Promise<any> => {
    const response = await api.post('/api/v1/tasks/generate');
    return response.data;
  },

  createTask: async (task: any): Promise<any> => {
    const response = await api.post('/api/v1/tasks', task);
    return response.data;
  },

  updateTask: async (id: string, updates: any): Promise<any> => {
    const response = await api.patch(`/api/v1/tasks/${id}`, updates);
    return response.data;
  },

  deleteTask: async (id: string): Promise<any> => {
    const response = await api.delete(`/api/v1/tasks/${id}`);
    return response.data;
  },
};

export default api;
