import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://powerautomate.top',
  output: 'static',
  compressHTML: true,
  build: { inlineStylesheets: 'auto' }
});
