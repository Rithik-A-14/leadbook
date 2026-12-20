import api from './axios';

export const notesApi = {
  list(params = {}) {
    return api.get('/notes', { params });
  },
  get(id) {
    return api.get(`/notes/${id}`);
  },
  create(data) {
    return api.post('/notes', data);
  },
  update(id, data) {
    return api.put(`/notes/${id}`, data);
  },
  remove(id) {
    return api.delete(`/notes/${id}`);
  },
};
