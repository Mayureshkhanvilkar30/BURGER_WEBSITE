import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Plain deferred script + relative paths, so dist/index.html also opens with a double-click
const openFromDisk = {
  name: 'open-from-disk',
  enforce: 'post',
  transformIndexHtml: { order: 'post', handler: (html) => html.replace('<script type="module" crossorigin', '<script defer').replaceAll(' crossorigin', '') },
};

export default defineConfig({
  base: './',
  plugins: [react(), openFromDisk],
  build: { modulePreload: false, cssCodeSplit: false, chunkSizeWarningLimit: 900, rollupOptions: { output: { format: 'iife' } } },
});
