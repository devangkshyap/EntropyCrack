import postcss from 'postcss';
import postcssConfig from './postcss.config.js';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: path.resolve(__dirname, '../backend/static/dist'),
    emptyOutDir: true,
  },
  server: {
    proxy: {
      '/analyze': 'http://localhost:5000',
      '/crack': 'http://localhost:5000',
      '/generate': 'http://localhost:5000',
      '/history': {
        target: 'http://localhost:5000',
        bypass: (request) => {
          if (request.method === 'GET' && (request.headers.accept || '').includes('text/html')) {
            return request.url;
          }
        },
      },
      '/compare': {
        target: 'http://localhost:5000',
        bypass: (request) => {
          if (request.method !== 'POST' && (request.headers.accept || '').includes('text/html')) {
            return request.url;
          }
        },
      },
      '/age-calculator': {
        target: 'http://localhost:5000',
        bypass: (request) => {
          if (request.method !== 'POST' && (request.headers.accept || '').includes('text/html')) {
            return request.url;
          }
        },
      },
      '/batch-analyze': 'http://localhost:5000',
      '/report/generate': 'http://localhost:5000',
      '/quiz/generate': 'http://localhost:5000',
      '/attack-viz/data': 'http://localhost:5000',
      '/wordlist': 'http://localhost:5000',
    }
  }
});
