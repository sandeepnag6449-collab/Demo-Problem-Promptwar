import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/lodash')) return 'vendor-lodash';
          if (id.includes('node_modules/recharts')) return 'recharts-core';
          if (id.includes('node_modules/d3-') || id.includes('node_modules/victory-vendor')) {
            return 'charts-vendor';
          }
          if (id.includes('node_modules/read-excel-file')) return 'excel';
          if (id.includes('node_modules/lucide-react')) return 'icons';
          return undefined;
        },
      },
    },
  },
});
