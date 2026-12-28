import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    // Every test runs a real Vite server or build.
    testTimeout: 30_000
  }
})
