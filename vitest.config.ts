import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    exclude: ['node_modules', 'dist', 'src/tests/e2e/**'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],
      exclude: [
        'node_modules/**',
        'dist/**',
        'playwright-report/**',
        'test-results/**',
        '**/*.config.ts',
        'src/tests/**',
        'src/scripts/**',
        'src/server.ts'
      ],
      thresholds: {
        lines: 80,
        functions: 75,
        branches: 75,
        statements: 80
      }
    }
  }
});
