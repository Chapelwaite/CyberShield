import api from './axios.js';

export const dashboardApi = {
  stats: () => api.get('/dashboard/stats').then((r) => r.data),
  charts: () => api.get('/dashboard/charts').then((r) => r.data),
};

export default dashboardApi;
