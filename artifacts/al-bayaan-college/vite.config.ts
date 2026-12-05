import { defineConfig } from 'vite';

export default defineConfig({
  // Keep source references relative so this static site works from its root.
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
