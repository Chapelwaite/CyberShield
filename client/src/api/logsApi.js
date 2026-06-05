import api from './axios.js';

export const logsApi = {
  /** params: { page, limit, search, status, formId, startDate, endDate } */
  list: (params = {}) => api.get('/logs', { params }).then((r) => r.data),

  get: (id) => api.get(`/logs/${id}`).then((r) => r.data),

  /** Returns a CSV Blob honoring the same filters as list(). */
  exportCsv: (params = {}) =>
    api.get('/logs/export/csv', { params, responseType: 'blob' }).then((r) => r.data),

  /**
   * Send a test submission to the public protection endpoint using a form's API key.
   * Mirrors what a real website would POST. `extraHeaders` lets the test tool
   * override the forwarded IP (x-forwarded-for).
   */
  protectSubmit: (apiKey, payload, extraHeaders = {}) =>
    api
      .post('/protect/submit', payload, { headers: { 'x-api-key': apiKey, ...extraHeaders } })
      .then((r) => r.data),
};

export default logsApi;
