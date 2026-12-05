import { defineConfig } from 'vite';

export default defineConfig({
  // Keep all source references relative so the built site works at both
  // a domain root and beneath a GitHub Pages project path.
  base: './',
  publicDir: 'public',
  build: {
    outDir: 'dist/public',
    emptyOutDir: true,
  },
  server: {
    port: Number(process.env.PORT) || 23269,
    host: '0.0.0.0',
    allowedHosts: true,
  },
  preview: {
    port: Number(process.env.PORT) || 23269,
    host: '0.0.0.0',
    allowedHosts: true,
  },
});
