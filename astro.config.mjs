// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Static output, deployed to GitHub Pages by .github/workflows/deploy.yml. English is the default locale and has no prefix;
// French will live under /fr/ once translated (add 'fr' to locales and to the sitemap i18n map).
export default defineConfig({
  site: 'https://novabyte.mu',
  output: 'static',
  trailingSlash: 'ignore',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  i18n: { defaultLocale: 'en', locales: ['en'], routing: { prefixDefaultLocale: false } },
  integrations: [sitemap({ i18n: { defaultLocale: 'en', locales: { en: 'en-MU' } } })],
  vite: { build: { assetsInlineLimit: 0 } },
});
