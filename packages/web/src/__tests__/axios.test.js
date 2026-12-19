import { describe, it, expect, vi, afterEach } from 'vitest';

vi.mock('axios', () => {
  const configs = [];
  const requestHandlers = [];
  return {
    default: {
      create: vi.fn((config) => {
        configs.push(config);
        const instance = {
          get: vi.fn(),
          interceptors: {
            request: {
              use: (fn) => {
                requestHandlers.push(fn);
              },
            },
            response: {
              use: vi.fn(),
            },
          },
        };
        instance._configs = configs;
        instance._requestHandlers = requestHandlers;
        return instance;
      }),
    },
  };
});

// Importing the module under test triggers axios.create() and the interceptors.
import api from '../api/axios';

describe('axios instance', () => {
  afterEach(() => {
    localStorage.removeItem('token');
  });

  it('has correct baseURL', () => {
    const config = api._configs[api._configs.length - 1];
    expect(config.baseURL).toBe('http://localhost:5000');
    expect(config.headers['Content-Type']).toBe('application/json');
  });

  it('request interceptor attaches Bearer token from localStorage', () => {
    expect(api._requestHandlers.length).toBeGreaterThan(0);
    const handler = api._requestHandlers[api._requestHandlers.length - 1];

    localStorage.setItem('token', 'test-token-123');
    const result = handler({ headers: {} });

    expect(result.headers.Authorization).toBe('Bearer test-token-123');
  });

  it('does not attach Authorization header when no token is present', () => {
    const handler = api._requestHandlers[api._requestHandlers.length - 1];
    const result = handler({ headers: {} });

    expect(result.headers.Authorization).toBeUndefined();
  });
});
