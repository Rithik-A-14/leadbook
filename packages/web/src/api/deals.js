import api from './axios';

export const dealsApi = {
  list() {
    return api.get('/deals');
  },
  create(data) {
    return api.post('/deals', data);
  },
  update(id, data) {
    return api.put(`/deals/${id}`, data);
  },
  pipeline() {
    return api.get('/deals/pipeline');
  },
  reorder(updates) {
    return api.put('/deals/reorder', { updates });
  },
};
