import { defineConfig } from 'vitest/config'
import { resolve } from 'node:path'

const alias = { '@': resolve(__dirname, './src') }

// Kept apart from vite.config.js, whose build plugins the tests do not need. Two projects:
// - unit: pure modules and the mock contract, in node without a DOM (*.test.ts)
// - component: React components rendered with Testing Library in jsdom (*.test.tsx)
export default defineConfig({
  resolve: { alias },
  test: {
    projects: [
      {
        resolve: { alias },
        test: {
          name: 'unit',
          include: ['src/**/*.test.ts', 'tests/contract/**/*.test.ts'],
          environment: 'node',
        },
      },
      {
        resolve: { alias },
        test: {
          name: 'component',
          include: ['src/**/*.test.tsx'],
          environment: 'jsdom',
          setupFiles: ['src/test/setup.ts'],
        },
      },
    ],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/**/*.d.ts', 'src/test/**'],
      reporter: ['text', 'html', 'lcov', 'json-summary', 'json'],
      reportsDirectory: './coverage',
    },
  },
})
