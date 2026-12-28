import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ command, mode }) => {
  // Fail the build instead of deploying a site that cannot reach its API.
  if (command === 'build' && !loadEnv(mode, process.cwd()).VITE_API_URL) {
    throw new Error('VITE_API_URL is not set. See .env.example.');
  }
  return { plugins: [react()] };
});
