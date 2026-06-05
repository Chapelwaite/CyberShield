import api from './axios.js';

export const listApi = {
  // Blocklist
  getBlocklist: (params = {}) => api.get('/blocklist', { params }).then((r) => r.data),
  addBlockItem: (data) => api.post('/blocklist', data).then((r) => r.data),
  deleteBlockItem: (id) => api.delete(`/blocklist/${id}`).then((r) => r.data),

  // Allowlist
  getAllowlist: (params = {}) => api.get('/allowlist', { params }).then((r) => r.data),
  addAllowItem: (data) => api.post('/allowlist', data).then((r) => r.data),
  deleteAllowItem: (id) => api.delete(`/allowlist/${id}`).then((r) => r.data),
};

export default listApi;
