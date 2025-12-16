import fs from 'node:fs/promises';
import path from 'node:path';
import react from '@vitejs/plugin-react-swc';
import { componentTagger } from 'lovable-tagger';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import xss from 'xss';

// https://vitejs.dev/config/
export default defineConfig(async ({ mode }) => {
  const folderList = [
    '/',
    '/01-blocklet-server-js',
    '/02-blocklet-cli',
    '/03-blocklet-meta',
    '/04-blocklet-js-sdk',
    '/05-blocklet-sdk',
    '/new/06-react-dev',
    '/07-web-smith',
  ];
  const folder = folderList[4];
  const reportData = await fs.readFile(`./template${folder}/integrity-report.json`, 'utf-8');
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
          // return html.replace('window.__REPORT_DATA__', `JSON.parse(${JSON.stringify(reportData.trim())})`);
          return html.replace('window.__REPORT_DATA__', xss(reportData));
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
