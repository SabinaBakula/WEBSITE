import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: process.env.NODE_ENV === 'production' ? './' : '/',
  root: fileURLToPath(new URL('./client', import.meta.url)),
  publicDir: fileURLToPath(new URL('./client/public', import.meta.url)),
  plugins: [react()],
  resolve: { alias: { '@': fileURLToPath(new URL('./client/src', import.meta.url)) } },
  build: { outDir: fileURLToPath(new URL('./dist/site', import.meta.url)), emptyOutDir: true },
  server: { host: true, allowedHosts: ['.manus.computer','.manuspre.computer','.manus-asia.computer','.manuscomputer.ai','.manusvm.computer','localhost','127.0.0.1'] },
});
