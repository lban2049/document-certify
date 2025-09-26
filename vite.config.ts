import fs from 'node:fs/promises';
import path from 'node:path';
import react from '@vitejs/plugin-react-swc';
import { componentTagger } from 'lovable-tagger';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// https://vitejs.dev/config/
export default defineConfig(async ({ mode }) => {
  const reportData = await fs.readFile('./template/integrity-report.json', 'utf-8');
  return {
    server: {
      host: '::',
      port: 8080,
    },
    plugins: [
      //
      react(),
      viteSingleFile(),
      mode === 'development' && componentTagger(),
      mode === 'development' && {
        name: 'inject-report-data',
        transformIndexHtml(html: string) {
          return html.replace('window.__REPORT_DATA__', reportData.trim());
        },
      },
    ].filter(Boolean),
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
  };
});
