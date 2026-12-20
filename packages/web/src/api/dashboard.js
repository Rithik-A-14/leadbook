import api from './axios';

export const dashboardApi = {
  stats() {
    return api.get('/dashboard/stats');
  },
};
