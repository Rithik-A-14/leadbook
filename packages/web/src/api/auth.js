import api from './axios';

export const authApi = {
  register(data) {
    return api.post('/auth/register', data);
  },
  login(data) {
    return api.post('/auth/login', data);
  },
  oauthCallback(provider, code) {
    return api.get(`/auth/oauth/${provider}/callback`, { params: { code } });
  },
  requestMagicLink(email) {
    return api.post('/auth/magic-link', { email });
  },
  verifyMagicLink(token) {
    return api.get('/auth/magic-link/verify', { params: { token } });
  },
  me() {
    return api.get('/auth/me');
  },
  updateProfile(data) {
    return api.patch('/auth/profile', data);
  },
  changePassword(data) {
    return api.post('/auth/change-password', data);
  },
  deleteAccount() {
    return api.delete('/auth/account');
  },
  aiStatus() {
    return api.get('/ai/status');
  },
};
