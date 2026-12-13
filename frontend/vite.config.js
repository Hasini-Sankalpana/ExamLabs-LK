import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  // In development, /api and /uploads are proxied to the backend, so no CORS setup is needed.
  const backend = env.VITE_DEV_BACKEND || 'http://localhost:4000';

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        '/api': backend,
        '/uploads': backend,
      },
    },
  };
});
