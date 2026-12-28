import { defineConfig } from 'astro/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const aboutJeffDir = path.dirname(fileURLToPath(import.meta.url));

/**
 * 本地开发专用：让 vite dev server 支持 public/ 下的目录索引
 * （请求 /cases/copilot-studio/ → 找 public/cases/copilot-studio/index.html）
 * 线上 nginx 自带该行为，这里只是让本地 dev 与线上一致。
 * 仅作用于 dev，不影响 build 产物。
 */
function publicDirIndexPlugin() {
  return {
    name: 'public-dir-index',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = req.url?.split('?')[0] ?? '';
        if (url.endsWith('/') && url !== '/') {
          const target = path.join(
            aboutJeffDir,
            'public',
            decodeURIComponent(url.slice(1)),
            'index.html'
          );
          if (fs.existsSync(target)) {
            req.url = url + 'index.html' + (req.url?.includes('?') ? req.url.slice(req.url.indexOf('?')) : '');
          }
        }
        next();
      });
    },
  };
}

// https://astro.build/config
export default defineConfig({
  site: 'https://powerautomate.top',
  output: 'static',
  compressHTML: true,
  build: {
    inlineStylesheets: 'auto',
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
  },
  vite: {
    server: {
      allowedHosts: true,
    },
    plugins: [publicDirIndexPlugin()],
  },
});
