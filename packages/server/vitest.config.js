import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Sets test env vars before any test file (and its imports) is evaluated,
    // so src/config/env.js validation passes without a real .env or DB.
    setupFiles: ['./__tests__/_setup.js'],
  },
});
