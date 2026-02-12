import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteStaticCopy } from 'vite-plugin-static-copy';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // Memastikan service-worker.js tercopy ke folder dist saat build
    viteStaticCopy({
      targets: [
        {
          src: 'service-worker.js',
          dest: ''
        }
      ]
    })
  ],
  server: {
    port: 3000
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true
  }
});