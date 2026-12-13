// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Static output. English at /, French at /fr/ with the same slugs. The contact form posts to a
// Cloudflare Pages Function in /functions, which runs once the site is served by Cloudflare Pages.
export default defineConfig({
  site: 'https://novabyte.mu',
  output: 'static',
  trailingSlash: 'ignore',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  i18n: { defaultLocale: 'en', locales: ['en', 'fr'], routing: { prefixDefaultLocale: false } },
  integrations: [sitemap({ i18n: { defaultLocale: 'en', locales: { en: 'en', fr: 'fr' } }, filter: (p) => !p.includes('/404') })],
  vite: { build: { assetsInlineLimit: 0 } },
});
