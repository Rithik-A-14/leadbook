import api from './axios';

export const tasksApi = {
  list(params = {}) {
    return api.get('/tasks', { params });
  },
  create(data) {
    return api.post('/tasks', data);
  },
  update(id, data) {
    return api.put(`/tasks/${id}`, data);
  },
  remove(id) {
    return api.delete(`/tasks/${id}`);
  },
  stats() {
    return api.get('/tasks/stats');
  },
};
