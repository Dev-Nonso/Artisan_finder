/**
 * FILE PURPOSE:
 * Vite build tool configuration for the React frontend application.
 * 
 * WHY EACH IMPORT IS NEEDED:
 * - defineConfig: Helper for type safety in Vite configuration.
 * - react: Vite plugin enabling JSX/TSX compilation and Fast Refresh.
 */

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Proxy configuration forwarding API and static upload calls during development
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});
