import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Saída em "build" (compatível com o workflow de deploy que sincroniza web/build no S3).
export default defineConfig({
  plugins: [react()],
  build: { outDir: 'build' },
  server: { port: 3000 },
});
