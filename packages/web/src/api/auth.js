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
};
