import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  timeout: 30000,
})

export const dealersApi = {
  getAll: (params?: { state?: string; status?: string; limit?: number }) =>
    api.get('/api/dealers/', { params }).then(r => r.data),
  getStats: () => api.get('/api/dealers/stats').then(r => r.data),
  getReactivationScores: (params?: { top_n?: number; state?: string }) =>
    api.get('/api/dealers/reactivation-scores', { params }).then(r => r.data),
  getById: (id: number) => api.get(`/api/dealers/${id}`).then(r => r.data),
  getTransactions: (id: number) => api.get(`/api/dealers/${id}/transactions`).then(r => r.data),
}

export const marketZonesApi = {
  getAll: (params?: { state?: string; zone_type?: string }) =>
    api.get('/api/market-zones/', { params }).then(r => r.data),
  getWhitespace: (minScore?: number) =>
    api.get('/api/market-zones/whitespace', { params: { min_vistar_score: minScore } }).then(r => r.data),
  getHeatmap: () => api.get('/api/market-zones/heatmap').then(r => r.data),
  getExpansionTargets: () => api.get('/api/market-zones/expansion-targets').then(r => r.data),
}

export const skuApi = {
  getAll: () => api.get('/api/sku/').then(r => r.data),
  getOptimization: (region?: string) =>
    api.get('/api/sku/optimization', { params: { region } }).then(r => r.data),
  getMatrix: () => api.get('/api/sku/matrix').then(r => r.data),
}

export const routesApi = {
  getAll: (state?: string) => api.get('/api/routes/', { params: { state } }).then(r => r.data),
  getSummary: () => api.get('/api/routes/optimization-summary').then(r => r.data),
}

export const agentsApi = {
  list: () => api.get('/api/agents/').then(r => r.data),
  run: (agentId: string, params?: object) =>
    api.post(`/api/agents/run/${agentId}`, params || {}).then(r => r.data),
}

export const copilotApi = {
  query: (query: string) => api.post('/api/copilot/query', { query }).then(r => r.data),
  getSuggestions: () => api.get('/api/copilot/suggestions').then(r => r.data),
}

export const simulatorApi = {
  run: (action: string, params: object) =>
    api.post('/api/simulator/run', { action, params }).then(r => r.data),
}

export const dashboardApi = {
  getOverview: () => api.get('/api/dashboard/overview').then(r => r.data),
}

export default api
