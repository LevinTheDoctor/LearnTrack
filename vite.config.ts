import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Cross-Origin-Isolation: OPFS (SQLite-WASM) benötigt diese Header,
  // damit SharedArrayBuffer/OPFS im Browser nutzbar sind.
  server: {
    // Hardening: Dev-Server nur lokal erreichbar, Dateisystem-Zugriff strikt.
    host: '127.0.0.1',
    fs: { strict: true },
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp',
    },
  },
  preview: {
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp',
    },
  },
  build: {
    sourcemap: false,
  },
  // sqlite-wasm darf nicht von Vite voroptimiert werden,
  // sonst gehen die WASM-Asset-Pfade verloren.
  optimizeDeps: {
    exclude: ['@sqlite.org/sqlite-wasm'],
  },
  worker: {
    format: 'es',
  },
})