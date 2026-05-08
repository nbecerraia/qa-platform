import axios from 'axios'

const api = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
})

// ─── Projects ────────────────────────────────────────────
export const projectsApi = {
  list:   ()          => api.get('/projects/').then(r => r.data),
  get:    (id: string)=> api.get(`/projects/${id}`).then(r => r.data),
  create: (data: any) => api.post('/projects/', data).then(r => r.data),
  delete: (id: string)=> api.delete(`/projects/${id}`),
}

// ─── Test Suites ─────────────────────────────────────────
export const suitesApi = {
  list:   (projectId?: string) => api.get('/test-suites/', { params: { project_id: projectId } }).then(r => r.data),
  create: (data: any)          => api.post('/test-suites/', data).then(r => r.data),
  getCases:(suiteId: string)   => api.get(`/test-suites/${suiteId}/test-cases`).then(r => r.data),
  createCase: (data: any)      => api.post('/test-suites/test-cases', data).then(r => r.data),
}

// ─── Test Runs ───────────────────────────────────────────
export const runsApi = {
  list:   (projectId?: string) => api.get('/test-runs/', { params: { project_id: projectId, limit: 30 } }).then(r => r.data),
  get:    (id: string)         => api.get(`/test-runs/${id}`).then(r => r.data),
  create: (data: any)          => api.post('/test-runs/', data).then(r => r.data),
  finish: (id: string)         => api.patch(`/test-runs/${id}/finish`).then(r => r.data),
  addResult: (runId: string, data: any) => api.post(`/test-runs/${runId}/results`, data).then(r => r.data),
}

// ─── KPIs ────────────────────────────────────────────────
export const kpisApi = {
  summary: (days = 30)    => api.get('/kpis/summary', { params: { days } }).then(r => r.data),
  trend:   (days = 14)    => api.get('/kpis/trend',   { params: { days } }).then(r => r.data),
}

// ─── Accessibility ────────────────────────────────────────
export const a11yApi = {
  list:    (projectId?: string) => api.get('/accessibility/', { params: { project_id: projectId, limit: 20 } }).then(r => r.data),
  summary: ()                   => api.get('/accessibility/summary').then(r => r.data),
  create:  (data: any)          => api.post('/accessibility/', data).then(r => r.data),
}

export default api
