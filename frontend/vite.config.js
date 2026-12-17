import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Production build is written straight into Spring Boot's static folder,
// so `mvn spring-boot:run` serves the React app at http://localhost:8080
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: '../src/main/resources/static',
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    proxy: { '/api': 'http://localhost:8080' }, // dev mode: `npm run dev`
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.js',
  },
});
