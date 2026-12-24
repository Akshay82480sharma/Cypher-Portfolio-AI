import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    proxy: {
      // Yahoo Finance does not answer browsers directly, so the development server passes requests on
      '/api/yahoo': {
        target: 'https://query1.finance.yahoo.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/yahoo/, ''),
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
      },
    },
  },
});
