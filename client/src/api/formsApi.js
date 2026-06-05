import api from './axios.js';

export const formsApi = {
  list: () => api.get('/forms').then((r) => r.data),
  get: (id) => api.get(`/forms/${id}`).then((r) => r.data),
  create: (data) => api.post('/forms', data).then((r) => r.data),
  update: (id, data) => api.put(`/forms/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/forms/${id}`).then((r) => r.data),
  regenerateKey: (id) => api.post(`/forms/${id}/regenerate-key`).then((r) => r.data),
};

export default formsApi;
