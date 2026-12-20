import api from './axios';

// Lead shape:
// { id, name, email, phone, company, stage, priority, source, value,
//   expectedCloseDate, notes, userId, createdAt, updatedAt }

export const leadsApi = {
  list(params) {
    return api.get('/leads', { params });
  },
  get(id) {
    return api.get(`/leads/${id}`);
  },
  create(data) {
    return api.post('/leads', data);
  },
  update(id, data) {
    return api.put(`/leads/${id}`, data);
  },
  remove(id) {
    return api.delete(`/leads/${id}`);
  },
  bulkDelete(ids) {
    return api.delete('/leads/bulk', { data: { ids } });
  },
  exportCsv(params) {
    return api.get('/leads/export/csv', { params, responseType: 'blob' });
  },
};
