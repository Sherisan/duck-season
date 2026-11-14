import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// The GameEngineAPI in dev (its "Urls" in appsettings.json). The game calls these paths on its own
// origin, so dev needs no CORS setup; production builds point at the API with VITE_API_BASE.
// GAME_API overrides it, e.g. GAME_API=http://localhost:5013 npm run dev.
const API = process.env.GAME_API || 'http://localhost:5003';
const toApi = { target: API, changeOrigin: true };
const hub = { ...toApi, ws: true };

export default defineConfig(({ command, mode }) => {
  // without it the built game would look for the API on its own host and never connect
  if (command === 'build' && !loadEnv(mode, process.cwd(), 'VITE_').VITE_API_BASE) {
    throw new Error('Set VITE_API_BASE (the GameEngineAPI address) in .env.production before building.');
  }
  return {
    plugins: [react()],
    server: {
      port: 5173,
      open: true,
      // the .NET backend (GameEngineAPI/, formerly server/) locks and writes files while it builds; watching them crashes the dev server
      watch: { ignored: ['**/server/**', '**/GameEngineAPI/**'] },
      proxy: { '/api': toApi, '/livecrashhub': hub, '/promohub': hub, '/gamehub': hub },
    },
  };
});
