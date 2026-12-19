// jsdom in Node 26 does not expose localStorage unless --localstorage-file is set.
// Stub it globally so the axios interceptor (which reads/writes localStorage) works.
const store = {};

Object.defineProperty(window, 'localStorage', {
  value: {
    getItem: (key) => store[key] ?? null,
    setItem: (key, value) => {
      store[key] = String(value);
    },
    removeItem: (key) => {
      delete store[key];
    },
    clear: () => {
      Object.keys(store).forEach((key) => delete store[key]);
    },
  },
  writable: false,
});
