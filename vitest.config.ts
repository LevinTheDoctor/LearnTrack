import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    globals: false,
  },
  // sqlite-wasm darf nicht von Vite voroptimiert werden.
  optimizeDeps: {
    exclude: ['@sqlite.org/sqlite-wasm'],
  },
})