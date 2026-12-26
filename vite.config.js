import { defineConfig } from 'vite';
// base relativa: a mesma build funciona no GitHub Pages em qualquer subpasta.
export default defineConfig({ base: './', build: { chunkSizeWarningLimit: 900 } });
