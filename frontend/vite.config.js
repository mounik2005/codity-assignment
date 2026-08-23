import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Proxy /api requests to the backend during development
    // This avoids CORS issues in dev without needing to configure the backend's CORS for localhost
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
  resolve: {
    alias: {
      // Allows: import { X } from '@/components/X'  instead of '../../../components/X'
      '@': '/src',
    },
  },
});
