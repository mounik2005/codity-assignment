import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Load test env vars
    env: {
      NODE_ENV: 'test',
    },
    // Run test files sequentially (important for DB state)
    sequence: {
      concurrent: false,
    },
    // Setup files for env + optional DB setup
    setupFiles: ['./tests/setup/each.js'],
    // Test file patterns
    include: ['tests/**/*.test.js'],
    exclude: ['node_modules', 'dist'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**/*.js'],
      exclude: ['src/db/generated/**', 'src/db/seed.js'],
    },
  },
});
